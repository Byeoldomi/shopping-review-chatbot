
import { NextResponse } from 'next/server';
// import { getEmbeddings } from '@/lib/rag';
import pinecone from '@/lib/pinecone';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const query = searchParams.get('query');

        if (!query) {
            return NextResponse.json({ error: 'Query parameter is required' }, { status: 400 });
        }

        const embeddingResponse = await pinecone.inference.embed({
            model: 'llama-text-embed-v2',
            inputs: [query],
            parameters: { inputType: 'query' }
        });

        // Ensure we handle the embedding response correctly (casting as any to access values for DenseEmbedding)
        const embeddingsData = embeddingResponse.data;
        const queryEmbedding = (embeddingsData[0] as any).values;

        const index = pinecone.index('review-chatbot');
        const queryResponse = await index.query({
            vector: queryEmbedding,
            topK: 5,
            includeMetadata: true,
        });

        const results = queryResponse.matches.map(match => ({
            pageContent: match.metadata?.text || '', // Retrieving text from metadata
            metadata: match.metadata
        }));

        return NextResponse.json({ results });

    } catch (error: any) {
        console.error('Search error:', error);
        return NextResponse.json({ error: 'Search failed', details: error.message }, { status: 500 });
    }
}
