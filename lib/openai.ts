import { ChatOpenAI } from '@langchain/openai';

if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is not defined');
}

export const model = new ChatOpenAI({
    openAIApiKey: process.env.OPENAI_API_KEY,
    modelName: 'gpt-5-nano', // 사용자의 요청에 따라 gpt-5-nano 설정
    temperature: 1,
});
