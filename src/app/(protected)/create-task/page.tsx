import type { Metadata } from 'next'
import Link from 'next/link'
import { CircleAlert } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import CreateTaskForm from '@/components/features/tasks/CreateTaskForm'
import { POINTS } from '@/lib/constants/app'
import { ROUTES } from '@/lib/constants/routes'

export const metadata: Metadata = { title: 'Create task' }

export default async function CreateTaskPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data: profile } = await supabase
    .from('users')
    .select('points, instagram_username, instagram_ig_user_id, instagram_token_expires_at')
    .eq('id', user.id)
    .single()

  const points = profile?.points ?? 0
  const expiresAt = profile?.instagram_token_expires_at
  const isExpired = Boolean(expiresAt && new Date(expiresAt) <= new Date())

  // Say what is missing up front; createTask checks all of this again on the server.
  const blocker = !profile?.instagram_ig_user_id
    ? { text: 'Connect your Instagram account before you create a task.', href: ROUTES.PROFILE, action: 'Connect Instagram' }
    : isExpired
      ? { text: 'Your Instagram connection has expired. Connect it again to create a task.', href: ROUTES.PROFILE, action: 'Reconnect' }
      : points < POINTS.TASK_CREATE_COST
        ? { text: `You need ${POINTS.TASK_CREATE_COST} points and have ${points}.`, href: ROUTES.TASKS_FEED, action: 'Earn points' }
        : null

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="display text-4xl sm:text-5xl">Create a task</h1>
        <p className="mt-3 text-lg text-muted">Other members will see it in their queue and earn points for doing it.</p>
      </div>

      {blocker && (
        <div className="notice notice-warning flex-wrap items-center">
          <CircleAlert className="size-5 shrink-0" aria-hidden />
          <p className="min-w-60 flex-1">{blocker.text}</p>
          <Link href={blocker.href} className="btn btn-secondary">
            {blocker.action}
          </Link>
        </div>
      )}

      <CreateTaskForm username={profile?.instagram_username ?? null} points={points} disabled={Boolean(blocker)} />
    </div>
  )
}
