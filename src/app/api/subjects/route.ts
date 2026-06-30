import { NextRequest, NextResponse } from 'next/server'
import { db, LOCAL_USER, newId } from '@/lib/db'

export async function GET() {
  const subjects = db.prepare(
    `SELECT * FROM subjects WHERE user_id = ? ORDER BY created_at DESC`
  ).all(LOCAL_USER.id)
  return NextResponse.json({ subjects })
}

export async function POST(request: NextRequest) {
  const { name, description, color, examDate } = await request.json()
  if (!name) return NextResponse.json({ error: 'Subject name required' }, { status: 400 })

  const id = newId()
  db.prepare(
    `INSERT INTO subjects (id, user_id, name, description, color, exam_date) VALUES (?, ?, ?, ?, ?, ?)`
  ).run(id, LOCAL_USER.id, name, description || null, color || '#6366f1', examDate || null)

  const subject = db.prepare(`SELECT * FROM subjects WHERE id = ?`).get(id)
  return NextResponse.json({ subject })
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const subjectId = searchParams.get('id')
  if (!subjectId) return NextResponse.json({ error: 'Missing subject id' }, { status: 400 })

  db.prepare(`DELETE FROM subjects WHERE id = ? AND user_id = ?`).run(subjectId, LOCAL_USER.id)
  return NextResponse.json({ success: true })
}
