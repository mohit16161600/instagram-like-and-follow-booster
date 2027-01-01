import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, CheckCircle2, CircleAlert, CirclePlus, Heart, UserPlus } from 'lucide-react'
import PointsChart from '@/components/features/user/PointsChart'
import ExchangeLoop from '@/components/layout/ExchangeLoop'
import { createClient, getSessionUser } from '@/lib/supabase/server'
import { POINTS } from '@/lib/constants/app'
import { ROUTES } from '@/lib/constants/routes'
import { dayKey, formatDate, lastDays } from '@/lib/format'
import { fetchNextTask } from '@/lib/tasks/queue'

export const metadata: Metadata = { title: 'Dashboard' }

const LIST_LIMIT = 6
const CHART_DAYS = 7

type DashboardPageProps = {
  searchParams?: Promise<{ created?: string }>
}

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const supabase = await createClient()
  const params = await searchParams
  const user = await getSessionUser()

  if (!user) return null

  const chartDays = lastDays(CHART_DAYS)

  const [
    { data: profile },
    { count: activeCount },
    { count: completedCount },
    { data: tasks },
    { data: earned },
    { data: weekActions },
    { data: nextTask },
  ] = await Promise.all([
    supabase.from('users').select('points, instagram_username').eq('id', user.id).single(),
    supabase.from('tasks').select('id', { count: 'exact', head: true }).eq('user_id', user.id).eq('status', 'active'),
    supabase
      .from('actions')
      .select('id', { count: 'exact', head: true })
      .eq('completed_by_user', user.id)
      .eq('status', 'approved'),
    supabase
      .from('tasks')
      .select('id, task_type, points_cost, status, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(LIST_LIMIT),
    supabase
      .from('actions')
      .select('id, points_earned, created_at, tasks(task_type)')
      .eq('completed_by_user', user.id)
      .eq('status', 'approved')
      .order('created_at', { ascending: false })
      .limit(LIST_LIMIT),
    supabase
      .from('actions')
      .select('points_earned, created_at')
      .eq('completed_by_user', user.id)
      .eq('status', 'approved')
      .gte('created_at', `${chartDays[0].key}T00:00:00+05:30`),
    fetchNextTask(supabase),
  ])

  // Both lists are newest-first and limited, so the merged top entries are exact.
  const activity = [
    ...(earned ?? []).map((action) => {
      const task = Array.isArray(action.tasks) ? action.tasks[0] : action.tasks
      return {
        id: action.id,
        type: task?.task_type,
        label: task?.task_type === 'like' ? 'Liked a post' : 'Followed a profile',
        change: action.points_earned,
        date: action.created_at,
      }
    }),
    ...(tasks ?? []).map((task) => ({
      id: task.id,
      type: 'create',
      label: task.task_type === 'like' ? 'Created a like task' : 'Created a follow task',
      change: -POINTS.TASK_CREATE_COST,
      date: task.created_at,
    })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, LIST_LIMIT)

  const points = profile?.points ?? 0
  const affordable = Math.floor(points / POINTS.TASK_CREATE_COST)
  const week = chartDays.map((day) => ({
    ...day,
    points: (weekActions ?? [])
      .filter((action) => dayKey(action.created_at) === day.key)
      .reduce((sum, action) => sum + action.points_earned, 0),
  }))

  return (
    <div className="space-y-6">
      <div className="pb-2">
        <h1 className="display text-4xl sm:text-5xl">Dashboard</h1>
        <p className="mt-3 text-lg break-all text-muted">
          {profile?.instagram_username ? `@${profile.instagram_username}` : user.email}
        </p>
      </div>

      {params?.created === '1' && (
        <div role="status" className="notice notice-success">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden />
          <p>Your task is live. Other members can see it in their queue now.</p>
        </div>
      )}

      {profile && !profile.instagram_username && (
        <div className="notice notice-warning flex-wrap items-center">
          <CircleAlert className="size-5 shrink-0" aria-hidden />
          <p className="min-w-60 flex-1">Add your Instagram username to earn points and create tasks.</p>
          <Link href={ROUTES.PROFILE} className="btn btn-secondary">
            Add username
          </Link>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <section className="sunset relative flex animate-rise flex-col justify-between overflow-hidden rounded-3xl p-6 sm:p-9">
          <ExchangeLoop className="absolute -top-20 -right-36 size-72 sm:-top-32 sm:-right-44 sm:size-96 text-night/15" strokeWidth={14} />
          <div className="relative">
            <h2 className="text-lg font-bold">Points balance</h2>
            <p className="display mt-3 text-8xl tabular-nums sm:text-9xl">{points}</p>
            <p className="mt-4 text-lg font-medium">
              {affordable > 0
                ? `Enough for ${affordable} ${affordable === 1 ? 'task' : 'tasks'} of your own.`
                : `${POINTS.TASK_CREATE_COST - points} more points for your next task.`}
              {nextTask &&
                ` ${nextTask.queue_count} ${nextTask.queue_count === 1 ? 'task is' : 'tasks are'} waiting for you.`}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href={ROUTES.TASKS_FEED} className="btn btn-night btn-lg max-sm:w-full">
                Earn points
                <ArrowRight className="size-5" aria-hidden />
              </Link>
              <Link
                href={ROUTES.CREATE_TASK}
                className="btn btn-lg border-2 border-night text-night hover:bg-night/10 max-sm:w-full"
              >
                Create task
              </Link>
            </div>
          </div>
          <dl className="relative mt-9 grid grid-cols-2 gap-3">
            {[
              { label: 'Your active tasks', value: activeCount ?? 0 },
              { label: 'Tasks you completed', value: completedCount ?? 0 },
            ].map(({ label, value }) => (
              <div key={label} className="flex flex-col-reverse justify-end rounded-2xl bg-night p-4 text-ink sm:p-5">
                <dt className="mt-1 text-sm text-muted">{label}</dt>
                <dd className="display text-3xl tabular-nums sm:text-4xl">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <PointsChart days={week} />
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-2">
        <section className="card">
          <h2 className="display border-b border-line px-6 py-5 text-xl">Your tasks</h2>
          {tasks?.length ? (
            <ul className="divide-y divide-line">
              {tasks.map((task) => {
                const isLike = task.task_type === 'like'
                const reward = isLike ? POINTS.REWARD_LIKE : POINTS.REWARD_FOLLOW
                const goal = POINTS.TASK_CREATE_COST / reward
                const done = Math.min(goal, Math.max(0, Math.floor((POINTS.TASK_CREATE_COST - task.points_cost) / reward)))
                const Icon = isLike ? Heart : UserPlus

                return (
                  <li key={task.id} className="flex gap-4 px-6 py-5">
                    <span className="sunset flex size-12 shrink-0 items-center justify-center rounded-2xl">
                      <Icon className="size-6" strokeWidth={2.5} aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                        <p className="text-lg font-bold tabular-nums">
                          {done} of {goal} {isLike ? 'likes' : 'follows'}
                        </p>
                        <p className="text-sm text-muted">
                          {task.status === 'completed' ? 'Finished' : formatDate(task.created_at)}
                        </p>
                      </div>
                      {/* One block per like or follow. */}
                      <div aria-hidden className="mt-3 flex gap-1">
                        {Array.from({ length: goal }, (_, i) => (
                          <span key={i} className={`h-2.5 flex-1 rounded-sm ${i < done ? 'bg-hot' : 'bg-line'}`} />
                        ))}
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          ) : (
            <div className="px-6 py-12 text-center">
              <p className="mx-auto max-w-xs leading-7 text-muted">
                Nothing here yet. Put a post in front of other creators for {POINTS.TASK_CREATE_COST} points.
              </p>
              <Link href={ROUTES.CREATE_TASK} className="btn btn-secondary mt-5">
                Create your first task
              </Link>
            </div>
          )}
        </section>

        <section className="card">
          <h2 className="display border-b border-line px-6 py-5 text-xl">Recent points</h2>
          {activity.length ? (
            <ul className="divide-y divide-line">
              {activity.map(({ id, type, label, change, date }) => {
                const Icon = type === 'create' ? CirclePlus : type === 'like' ? Heart : UserPlus

                return (
                  <li key={id} className="flex items-center gap-4 px-6 py-4">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-raised">
                      <Icon className={`size-5 ${change > 0 ? 'text-gold' : 'text-muted'}`} aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold">{label}</p>
                      <p className="text-sm text-muted">{formatDate(date)}</p>
                    </div>
                    <p className={`display text-xl tabular-nums ${change > 0 ? 'text-gold' : 'text-muted'}`}>
                      {change > 0 ? `+${change}` : `−${Math.abs(change)}`}
                    </p>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="mx-auto max-w-xs px-6 py-12 text-center leading-7 text-muted">
              Points you earn and spend will show up here.
            </p>
          )}
        </section>
      </div>
    </div>
  )
}
