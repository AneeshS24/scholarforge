import { Suspense } from 'react'
import { db, LOCAL_USER } from '@/lib/db'
import { ExamClient } from '@/components/exam/exam-client'

export default function ExamPage() {
  const subjects = db.prepare(
    `SELECT id, name, color FROM subjects WHERE user_id = ? ORDER BY created_at DESC`
  ).all(LOCAL_USER.id) as Array<{ id: string; name: string; color: string }>

  return (
    <Suspense>
      <ExamClient subjects={subjects} />
    </Suspense>
  )
}
