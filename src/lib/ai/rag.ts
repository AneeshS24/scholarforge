import { db } from '@/lib/db'
import { embedText } from './embeddings'

export interface RetrievedChunk {
  id: string
  content: string
  similarity: number
  metadata: Record<string, unknown>
}

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0, normA = 0, normB = 0
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]
    normA += a[i] * a[i]
    normB += b[i] * b[i]
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB)
  return denom === 0 ? 0 : dot / denom
}

export async function retrieveRelevantChunks(
  query: string,
  subjectId: string,
  userId: string,
  topK = 5
): Promise<RetrievedChunk[]> {
  const queryEmbedding = await embedText(query)

  const rows = db.prepare(`
    SELECT id, content, metadata, embedding
    FROM document_chunks
    WHERE subject_id = ? AND user_id = ?
  `).all(subjectId, userId) as Array<{
    id: string
    content: string
    metadata: string
    embedding: string | null
  }>

  return rows
    .map(row => {
      const embedding = row.embedding ? (JSON.parse(row.embedding) as number[]) : []
      return {
        id: row.id,
        content: row.content,
        similarity: embedding.length > 0 ? cosineSimilarity(queryEmbedding, embedding) : 0,
        metadata: JSON.parse(row.metadata || '{}') as Record<string, unknown>,
      }
    })
    .filter(r => r.similarity > 0.3)
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, topK)
}

export function buildRAGSystemPrompt(subjectName: string, chunks: RetrievedChunk[]): string {
  const context = chunks
    .map((c, i) => `[Source ${i + 1}]\n${c.content}`)
    .join('\n\n---\n\n')

  return `You are ScholarForge AI, an expert academic tutor for ${subjectName}.

You ALWAYS answer based on the student's uploaded study material provided below. If the answer isn't in the material, say so clearly and provide a general academic explanation.

Be concise, clear, and student-friendly. Use bullet points and structure for complex explanations.

## Student's Study Material:
${context || 'No documents uploaded yet. Answer from general knowledge.'}

Instructions:
- Ground answers in the provided material
- Cite [Source N] when referencing specific content
- Break down complex concepts simply
- Encourage the student`
}
