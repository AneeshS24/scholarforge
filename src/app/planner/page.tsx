import { db, LOCAL_USER } from '@/lib/db'
import { PlannerClient } from '@/components/planner/planner-client'

export default function PlannerPage() {
  const subjects = db.prepare(
    `SELECT id, name, color, exam_date FROM subjects WHERE user_id = ? ORDER BY created_at DESC`
  ).all(LOCAL_USER.id) as Array<{ id: string; name: string; color: string; exam_date: string | null }>

  return <PlannerClient subjects={subjects} />
}
