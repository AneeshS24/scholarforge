import OpenAI from 'openai'

const ollamaEmbeddings = new OpenAI({
  baseURL: process.env.OLLAMA_BASE_URL || 'http://localhost:11434/v1',
  apiKey: 'ollama',
})

const EMBED_MODEL = process.env.OLLAMA_EMBED_MODEL || 'nomic-embed-text'

export async function embedText(text: string): Promise<number[]> {
  const response = await ollamaEmbeddings.embeddings.create({
    model: EMBED_MODEL,
    input: text.slice(0, 8192),
  })
  return response.data[0].embedding
}

export async function embedBatch(texts: string[]): Promise<number[][]> {
  const embeddings: number[][] = []
  for (let i = 0; i < texts.length; i += 20) {
    const batch = texts.slice(i, i + 20).map(t => t.slice(0, 8192))
    const response = await ollamaEmbeddings.embeddings.create({
      model: EMBED_MODEL,
      input: batch,
    })
    embeddings.push(...response.data.map(d => d.embedding))
  }
  return embeddings
}
