import { PineconeEmbeddings } from '@langchain/pinecone';
import { PineconeStore } from '@langchain/pinecone';
import pinecone from './pinecone';

export async function getEmbeddings() {
    // Ensure API key is present
    if (!process.env.PINECONE_API_KEY) {
        throw new Error('PINECONE_API_KEY is missing');
    }

    return new PineconeEmbeddings({
        model: 'llama-text-embed-v2',
        // In newer versions, it might use 'apiKey' or rely on process.env.PINECONE_API_KEY
        // But LangChain usually prefers explicit passing or env.
    });
}

export async function getVectorStore() {
    const embeddings = await getEmbeddings();
    const index = pinecone.index('review-chatbot'); // Use lowercase .index() for the client

    return await PineconeStore.fromExistingIndex(
        embeddings,
        {
            pineconeIndex: index,
            // You can also provide indexName: 'review-chatbot' if pineconeIndex is not working well
        }
    );
}
