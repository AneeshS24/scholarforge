import { NextRequest, NextResponse } from 'next/server'
import { db, LOCAL_USER, newId } from '@/lib/db'
import { retrieveRelevantChunks, buildRAGSystemPrompt } from '@/lib/ai/rag'
import { llm, LLM_MODEL } from '@/lib/ai/claude'

export async function POST(request: NextRequest) {
  try {
    const { messages, subjectId, subjectName } = await request.json()
    if (!messages || !subjectId) {
      return NextResponse.json({ error: 'Missing messages or subjectId' }, { status: 400 })
    }

    const userMessage = messages[messages.length - 1]?.content || ''
    const chunks = await retrieveRelevantChunks(userMessage, subjectId, LOCAL_USER.id, 6)
    const systemPrompt = buildRAGSystemPrompt(subjectName || 'your subject', chunks)

    db.prepare(
      `INSERT INTO chat_messages (id, subject_id, user_id, role, content) VALUES (?, ?, ?, 'user', ?)`
    ).run(newId(), subjectId, LOCAL_USER.id, userMessage)

    const encoder = new TextEncoder()
    const stream = new TransformStream()
    const writer = stream.writable.getWriter()
    let fullResponse = ''

    const streamingPromise = (async () => {
      try {
        const s = await llm.chat.completions.create({
          model: LLM_MODEL,
          max_tokens: 4096,
          stream: true,
          messages: [
            { role: 'system', content: systemPrompt },
            ...messages.slice(0, -1).concat([{ role: 'user', content: userMessage }]),
          ],
        })
        for await (const chunk of s) {
          const text = chunk.choices[0]?.delta?.content || ''
          if (text) {
            fullResponse += text
            await writer.write(encoder.encode(`data: ${JSON.stringify({ text })}\n\n`))
          }
        }
        db.prepare(
          `INSERT INTO chat_messages (id, subject_id, user_id, role, content, sources) VALUES (?, ?, ?, 'assistant', ?, ?)`
        ).run(newId(), subjectId, LOCAL_USER.id, fullResponse, JSON.stringify(chunks.map(c => ({ id: c.id, similarity: c.similarity }))))
        await writer.write(encoder.encode(`data: ${JSON.stringify({ done: true, sources: chunks.length })}\n\n`))
        await writer.close()
      } catch (err) {
        console.error('Stream error:', err)
        await writer.write(encoder.encode(`data: ${JSON.stringify({ error: 'Stream failed' })}\n\n`))
        await writer.close()
      }
    })()

    streamingPromise.catch(console.error)

    return new Response(stream.readable, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    })
  } catch (error) {
    console.error('Chat error:', error)
    return NextResponse.json({ error: 'Chat failed' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const subjectId = searchParams.get('subjectId')
  if (!subjectId) return NextResponse.json({ messages: [] })

  const messages = db.prepare(`
    SELECT * FROM chat_messages
    WHERE subject_id = ? AND user_id = ?
    ORDER BY created_at ASC
    LIMIT 100
  `).all(subjectId, LOCAL_USER.id)

  return NextResponse.json({ messages })
}
