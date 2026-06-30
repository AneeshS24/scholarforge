import { Suspense } from 'react'
import { db, LOCAL_USER } from '@/lib/db'
import { UploadClient } from '@/components/upload/upload-client'

export default function UploadPage() {
  const subjects = db.prepare(
    `SELECT id, name, color FROM subjects WHERE user_id = ? ORDER BY created_at DESC`
  ).all(LOCAL_USER.id) as Array<{ id: string; name: string; color: string }>

  return (
    <Suspense>
      <UploadClient subjects={subjects} />
    </Suspense>
  )
}
