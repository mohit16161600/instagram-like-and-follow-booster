import type { Metadata } from 'next'
import Link from 'next/link'
import { CheckCircle2, CircleAlert, Heart, Lock, UserPlus } from 'lucide-react'
import { reportSystemIssue } from '@/lib/alerts/report'
import { createClient } from '@/lib/supabase/server'
import ExchangeLoop from '@/components/layout/ExchangeLoop'
import TaskCard from '@/components/features/tasks/TaskCard'
import { POINTS } from '@/lib/constants/app'
import { ROUTES } from '@/lib/constants/routes'
import { fetchNextTask } from '@/lib/tasks/queue'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Earn points' }

const RULES = [
  { icon: UserPlus, title: 'Follow', text: `${POINTS.REWARD_FOLLOW} points each. We look for you in the owner's follower list.` },
  { icon: Heart, title: 'Like', text: `${POINTS.REWARD_LIKE} point each. You also comment a one-time code so we can check it.` },
  { icon: Lock, title: 'One try', text: 'If a check finds nothing, that task is locked for you. Finish it before you verify.' },
]

type TasksFeedPageProps = {
  searchParams?: Promise<{ result?: string }>
}

export default async function TasksFeedPage({ searchParams }: TasksFeedPageProps) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const params = await searchParams

  if (!user) return null

  const [{ data: profile }, { data: task, error }] = await Promise.all([
    supabase.from('users').select('instagram_ig_user_id').eq('id', user.id).single(),
    fetchNextTask(supabase),
  ])

  if (error) {
    console.error('[tasks-feed] Failed to load tasks:', error)
    reportSystemIssue('tasks-feed/load-tasks', {
      category: 'tasks',
      detail: error.message,
      userMessage: 'Failed to load tasks.',
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="display text-4xl sm:text-5xl">Earn points</h1>
        <p className="mt-3 text-lg text-muted">Do the task, then verify it to get your points.</p>
      </div>

      {params?.result === 'earned' && (
        <div role="status" className="notice notice-success">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden />
          <p>Task verified. Your points have been added.</p>
        </div>
      )}

      {params?.result === 'locked' && (
        <div role="status" className="notice notice-error">
          <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden />
          <p>Your last task could not be confirmed on Instagram, so it is locked and no points were added.</p>
        </div>
      )}

      {profile && !profile.instagram_ig_user_id && (
        <div className="notice notice-warning flex-wrap items-center">
          <CircleAlert className="size-5 shrink-0" aria-hidden />
          <p className="min-w-60 flex-1">Connect your Instagram account first, so we can check your tasks.</p>
          <Link href={ROUTES.PROFILE} className="btn btn-secondary">
            Connect Instagram
          </Link>
        </div>
      )}

      <div className="grid items-start gap-6 xl:grid-cols-[1fr_20rem]">
        {error ? (
          <div role="alert" className="notice notice-error">
            <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden />
            <p>Tasks could not be loaded. Refresh the page or try again later.</p>
          </div>
        ) : task ? (
          <TaskCard key={task.id} task={task} />
        ) : (
          <div className="card relative overflow-hidden px-6 py-24 text-center sm:py-32">
            <ExchangeLoop className="animate-orbit absolute top-1/2 left-1/2 -mt-68 -ml-68 size-136 text-line" strokeWidth={6} />
            <h2 className="display relative text-3xl sm:text-4xl">No tasks right now</h2>
            <p className="relative mx-auto mt-4 max-w-sm leading-7 text-muted">
              You have done everything in your queue. New tasks show up here when other members create them.
            </p>
            <Link href={ROUTES.CREATE_TASK} className="btn btn-primary btn-lg relative mt-8">
              Create your own task
            </Link>
          </div>
        )}

        <aside className="card p-6">
          <h2 className="display text-xl">How it works</h2>
          <dl className="mt-6 grid gap-6 text-sm leading-6 md:grid-cols-3 xl:grid-cols-1">
            {RULES.map(({ icon: Icon, title, text }) => (
              <div key={title}>
                <dt className="flex items-center gap-2.5 text-base font-bold">
                  <Icon className="size-5 text-gold" aria-hidden />
                  {title}
                </dt>
                <dd className="mt-1.5 text-muted">{text}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </div>
  )
}
