import { Suspense } from 'react'
import { db, LOCAL_USER } from '@/lib/db'
import { ChatClient } from '@/components/chat/chat-client'

export default function ChatPage() {
  const subjects = db.prepare(
    `SELECT id, name, color FROM subjects WHERE user_id = ? ORDER BY created_at DESC`
  ).all(LOCAL_USER.id) as Array<{ id: string; name: string; color: string }>

  return (
    <Suspense>
      <ChatClient subjects={subjects} />
    </Suspense>
  )
}
