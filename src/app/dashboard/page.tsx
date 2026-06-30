import { db, LOCAL_USER } from '@/lib/db'
import { DashboardClient } from '@/components/dashboard/dashboard-client'

export default function DashboardPage() {
  const subjects = db.prepare(
    `SELECT * FROM subjects WHERE user_id = ? ORDER BY created_at DESC`
  ).all(LOCAL_USER.id) as Array<{
    id: string; name: string; description: string | null; color: string
    exam_date: string | null; progress: number; created_at: string
  }>

  return (
    <DashboardClient
      profile={LOCAL_USER}
      initialSubjects={subjects}
      userId={LOCAL_USER.id}
    />
  )
}
