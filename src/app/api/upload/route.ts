import { NextRequest, NextResponse } from 'next/server'
import { db, LOCAL_USER, newId } from '@/lib/db'
import { chunkText } from '@/lib/ai/chunker'
import { embedBatch } from '@/lib/ai/embeddings'
import path from 'path'
import fs from 'fs'

async function extractTextFromPDF(buffer: Buffer): Promise<string> {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const pdfParse = require('pdf-parse/lib/pdf-parse.js')
  const data = await pdfParse(buffer)
  return data.text
}

async function extractTextFromDocx(buffer: Buffer): Promise<string> {
  const mammoth = await import('mammoth')
  const result = await mammoth.extractRawText({ buffer })
  return result.value
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const subjectId = formData.get('subjectId') as string

    if (!file || !subjectId) {
      return NextResponse.json({ error: 'Missing file or subjectId' }, { status: 400 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const fileName = file.name.toLowerCase()

    const uploadDir = path.join(process.cwd(), 'uploads', LOCAL_USER.id, subjectId)
    fs.mkdirSync(uploadDir, { recursive: true })
    const storagePath = path.join(uploadDir, `${Date.now()}-${file.name}`)
    fs.writeFileSync(storagePath, buffer)

    let rawText = ''
    const docType = fileName.endsWith('.pdf') ? 'pdf'
      : fileName.endsWith('.docx') || fileName.endsWith('.doc') ? 'docx'
      : fileName.endsWith('.txt') || fileName.endsWith('.md') ? 'text'
      : 'image'

    if (fileName.endsWith('.pdf')) {
      rawText = await extractTextFromPDF(buffer)
    } else if (fileName.endsWith('.docx') || fileName.endsWith('.doc')) {
      rawText = await extractTextFromDocx(buffer)
    } else if (fileName.endsWith('.txt') || fileName.endsWith('.md')) {
      rawText = buffer.toString('utf-8')
    } else {
      rawText = `Document: ${file.name}\n(Image content — use chat to ask questions about this topic)`
    }

    const docId = newId()
    db.prepare(`
      INSERT INTO documents (id, subject_id, user_id, name, type, storage_path, raw_text, page_count, size_bytes, processed)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
    `).run(docId, subjectId, LOCAL_USER.id, file.name, docType, storagePath, rawText, 1, file.size)

    const chunks = chunkText(rawText)
    if (chunks.length > 0) {
      const embeddings = await embedBatch(chunks)
      const insertChunk = db.prepare(`
        INSERT INTO document_chunks (id, document_id, subject_id, user_id, content, chunk_index, embedding, metadata)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `)
      db.transaction(() => {
        for (let i = 0; i < chunks.length; i++) {
          insertChunk.run(
            newId(), docId, subjectId, LOCAL_USER.id,
            chunks[i], i,
            JSON.stringify(embeddings[i]),
            JSON.stringify({ document_name: file.name, chunk_index: i })
          )
        }
      })()
      db.prepare(`UPDATE documents SET processed = 1 WHERE id = ?`).run(docId)
    }

    return NextResponse.json({
      success: true,
      document: { id: docId, name: file.name, chunksCreated: chunks.length },
    })
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
  }
}
