import { NextResponse } from 'next/server';
import pinecone from '@/lib/pinecone';
import { model } from '@/lib/openai';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';

export async function POST(request: Request) {
    try {
        const { messages } = await request.json();
        const lastMessage = messages[messages.length - 1].content;

        // 1. Get embedding for the query
        // We use the same Pinecone inference API as in /api/search
        const embeddingResponse = await pinecone.inference.embed({
            model: 'llama-text-embed-v2',
            inputs: [lastMessage],
            parameters: { inputType: 'query' }
        });
        const queryEmbedding = (embeddingResponse.data[0] as any).values;

        // 2. Search Pinecone
        const index = pinecone.index('review-chatbot');
        const queryResponse = await index.query({
            vector: queryEmbedding,
            topK: 5,
            includeMetadata: true,
        });

        const contextReviews = queryResponse.matches.map(match => ({
            id: match.metadata?.id,
            author: match.metadata?.author,
            rating: match.metadata?.rating,
            date: match.metadata?.date,
            content: match.metadata?.text,
            relevance: Math.round(match.score! * 100)
        }));

        // 3. Construct Context for OpenAI
        const contextString = contextReviews
            .map((r, i) => `[리뷰 ${i + 1}]\n작성자: ${r.author}\n평점: ${r.rating}\n날짜: ${r.date}\n내용: ${r.content}`)
            .join('\n\n');

        // 4. Call OpenAI via LangChain
        const response = await model.invoke([
            new SystemMessage(`당신은 쇼핑몰의 리뷰 분석 AI 전문가입니다. 
제공된 리뷰 컨텍스트를 바탕으로 사용자의 질문에 친절하고 정확하게 답변하세요.
답변 시 다음 가이드라인을 따르세요:
- 답변은 한국어로 작성하세요.
- 제공된 리뷰 내용에 기반하여 답변하고, 리뷰에 없는 내용은 추측하지 마세요.
- 답변 끝에는 분석에 활용된 리뷰들의 핵심을 한 문장으로 요약해 "핵심 발견: ..." 형식으로 적어주세요.
- 답변은 전문적이면서도 친절한 톤을 유지하세요.`),
            new HumanMessage(`제공된 리뷰 컨텍스트:\n${contextString}\n\n사용자 질문: ${lastMessage}`)
        ]);

        return NextResponse.json({
            answer: response.content,
            sources: contextReviews
        });

    } catch (error: any) {
        console.error('Chat error:', error);
        return NextResponse.json({
            error: 'AI 답변 생성 중 오류가 발생했습니다.',
            details: error.message
        }, { status: 500 });
    }
}
