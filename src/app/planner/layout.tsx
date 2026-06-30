import { LOCAL_USER } from '@/lib/db'
import { Sidebar } from '@/components/layout/sidebar'

export default function PlannerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-zinc-950 overflow-hidden">
      <Sidebar
        userEmail={LOCAL_USER.email}
        userName={LOCAL_USER.full_name}
        streak={LOCAL_USER.study_streak}
      />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  )
}
