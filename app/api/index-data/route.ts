
import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
// import { getEmbeddings } from '@/lib/rag';
import pinecone from '@/lib/pinecone';
// @ts-ignore
import { Document } from '@langchain/core/documents';
import fs from 'fs';
import path from 'path';
// @ts-ignore
import { parse } from 'csv-parse/sync';

export async function POST() {
    try {
        const csvFilePath = path.join(process.cwd(), 'samples', 'review.csv');
        const fileContent = fs.readFileSync(csvFilePath, 'utf-8');

        const records = parse(fileContent, {
            columns: true,
            skip_empty_lines: true,
            bom: true, // Handle UTF-8 BOM
        });

        console.log(`Loaded ${records?.length} records from CSV. Type: ${typeof records}, IsArray: ${Array.isArray(records)}`);
        if (!records || !Array.isArray(records)) {
            throw new Error(`CSV 파싱 결과가 배열이 아닙니다. (${typeof records})`);
        }

        // 1. Insert into Supabase
        // Transform records if necessary to match DB schema (e.g., date parsing)
        // The CSV date format is YYYY-MM-DD which postgres timestamp should handle.
        // 'verified_purchase' in CSV is 'True'/'False' string, supabase/postgres boolean might need true/false boolean or compatible string.
        // CSV parser might parse them as strings. Let's convert.

        const formattedRecords = records.map((record: any) => ({
            id: parseInt(record.id),
            rating: parseInt(record.rating),
            title: record.title,
            content: record.content,
            author: record.author,
            date: record.date,
            helpful_votes: parseInt(record.helpful_votes),
            verified_purchase: record.verified_purchase === 'True' || record.verified_purchase === 'true',
        }));

        console.log(`Formatted ${formattedRecords?.length} records.`);
        if (!formattedRecords) {
            throw new Error('formattedRecords가 undefined입니다.');
        }

        const { error: supabaseError } = await supabase
            .from('reviews')
            .upsert(formattedRecords, { onConflict: 'id' });

        if (supabaseError) {
            console.error('Supabase error:', supabaseError);
            return NextResponse.json({
                error: 'Supabase upload failed',
                details: JSON.stringify(supabaseError)
            }, { status: 500 });
        }

        console.log('Uploaded records to Supabase.');

        // 2. Index into Pinecone via LangChain
        // console.log('Generating embeddings...');
        // const embeddings = await getEmbeddings();

        const texts = formattedRecords.map((record: any) => `제목: ${record.title}\n내용: ${record.content}`);
        console.log(`Generated ${texts?.length} texts for embedding.`);

        // Direct Pinecone Inference with batching
        // Model limit is 96, so we use a safe batch size like 90.
        const embeddingBatchSize = 90;
        const vectors: number[][] = [];

        console.log('Generating embeddings via Pinecone SDK inference (batched)...');

        for (let i = 0; i < texts.length; i += embeddingBatchSize) {
            const batchTexts = texts.slice(i, i + embeddingBatchSize);
            console.log(`Processing embedding batch ${Math.floor(i / embeddingBatchSize) + 1} (${batchTexts.length} items)`);

            const embeddingResponse = await pinecone.inference.embed({
                model: 'llama-text-embed-v2',
                inputs: batchTexts,
                parameters: { inputType: 'passage' }
            });

            // embeddingResponse.data is Array<Embedding>
            // We need to map it to Array<number[]> (values)
            const batchVectors = embeddingResponse.data.map((emb: any) => emb.values);
            vectors.push(...batchVectors);
        }

        console.log(`Generated ${vectors?.length} vectors.`);
        if (!vectors) {
            throw new Error('임베딩 생성 결과(vectors)가 undefined입니다.');
        }

        console.log('Constructing Pinecone records...');
        const pineconeRecords = formattedRecords.map((record: any, index: number) => ({
            id: String(record.id),
            values: vectors[index],
            metadata: {
                id: record.id,
                rating: record.rating,
                author: record.author,
                date: record.date,
                helpful_votes: record.helpful_votes,
                verified_purchase: record.verified_purchase,
                text: `제목: ${record.title}\n내용: ${record.content}` // Storing text in metadata for retrieval
            },
        }));

        console.log('Upserting to Pinecone...');
        const index = pinecone.index('review-chatbot');

        // Batch upsert if needed (Pinecone handles large batches reasonably well, but splitting is safer)
        const batchSize = 100;
        for (let i = 0; i < pineconeRecords.length; i += batchSize) {
            const batch = pineconeRecords.slice(i, i + batchSize);
            await index.upsert({ records: batch });
        }


        console.log('Indexed documents in Pinecone.');

        return NextResponse.json({ success: true, count: records.length });

    } catch (error: any) {
        console.error('Indexing error details:', error);
        const errorMessage = error instanceof Error ? error.message : String(error);
        const errorStack = error instanceof Error ? error.stack : undefined;

        return NextResponse.json({
            error: 'Indexing failed',
            details: errorMessage,
            stack: errorStack
        }, { status: 500 });
    }
}
