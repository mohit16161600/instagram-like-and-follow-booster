import { reportSystemIssue } from '@/lib/alerts/report'
import { createClient } from '@/lib/supabase/server'
import TaskCard from '@/components/features/tasks/TaskCard'
import { ROUTES } from '@/lib/constants/routes'
import { CheckCircle2, ExternalLink as ExternalLinkIcon, Inbox, Sparkles, UserCircle2 } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

type TaskFeedRecord = {
  id: string
  task_type: string
  instagram_link: string
  points_cost: number
  user_id: string
  status: string
  actions: Array<{
    completed_by_user: string
    status: string | null
    points_earned: number | null
    review_notes: string | null
    verification_input: string | null
  }>
}

type RawTaskUser = {
  instagram_username: string | null
}

type TaskRow = Omit<TaskFeedRecord, 'actions'> & {
  users?: RawTaskUser[] | RawTaskUser | null
}

type ActionRow = {
  task_id: string
  completed_by_user: string
  points_earned: number | null
  status: string | null
}

function getTaskUsername(task: TaskFeedRecord, usernameByUserId: Map<string, string | null>) {
  return usernameByUserId.get(task.user_id) ?? null
}

function attachActions(tasks: TaskRow[], actions: ActionRow[]): TaskFeedRecord[] {
  const actionsByTaskId = new Map<string, TaskFeedRecord['actions']>()

  for (const action of actions) {
    const existing = actionsByTaskId.get(action.task_id) ?? []
    existing.push({
      completed_by_user: action.completed_by_user,
      status: action.status ?? 'approved',
      points_earned: action.points_earned,
      review_notes: null,
      verification_input: null,
    })
    actionsByTaskId.set(action.task_id, existing)
  }

  return tasks.map((task) => ({
    ...task,
    actions: actionsByTaskId.get(task.id) ?? [],
  }))
}

async function loadActionsForTasks(
  supabase: Awaited<ReturnType<typeof createClient>>,
  taskIds: string[],
  userId: string,
): Promise<ActionRow[]> {
  if (!taskIds.length) {
    return []
  }

  const { data, error } = await supabase
    .from('actions')
    .select('task_id, completed_by_user, points_earned, status')
    .in('task_id', taskIds)
    .eq('completed_by_user', userId)

  if (error) {
    console.error('[tasks-feed] Failed to load actions for tasks:', error)
    return []
  }

  return (data as ActionRow[] | null) ?? []
}

type TasksFeedPageProps = {
  searchParams?: Promise<{
    created?: string
  }>
}

export default async function TasksFeedPage({ searchParams }: TasksFeedPageProps) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const params = await searchParams

  if (!user) return null

  const { data: myProfile } = await supabase
    .from('users')
    .select('instagram_username, instagram_ig_user_id')
    .eq('id', user.id)
    .single()

  const profileReady = Boolean(myProfile?.instagram_ig_user_id)

  // Fetch active tasks not created by the current user.
  // We then filter out tasks the user has already completed (via a
  // separate query on the actions table to avoid embedded-filter pitfalls).
  const { data: allActiveTasks, error } = await supabase
    .from('tasks')
    .select('id, task_type, instagram_link, points_cost, user_id, status, users(instagram_username)')
    .eq('status', 'active')
    .neq('user_id', user.id)
    .order('created_at', { ascending: true })
    .limit(50)

  if (error) {
    console.error('[tasks-feed] Failed to load tasks:', error)
    reportSystemIssue('tasks-feed/load-tasks', {
      category: 'tasks',
      detail: error.message,
      userMessage: 'Failed to load tasks.',
    })
    return (
      <div className="space-y-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">
        <p className="font-medium">Failed to load tasks.</p>
        <p className="text-sm">{error.message}</p>
      </div>
    )
  }

  const rawTasks: TaskRow[] = (allActiveTasks ?? []) as TaskRow[]
  const taskIds = rawTasks.map((task) => task.id)

  const relatedActions = await loadActionsForTasks(supabase, taskIds, user.id)

  const usernameByUserId = new Map<string, string | null>(
    rawTasks.map((task) => {
      const userData = Array.isArray(task.users) ? task.users[0] : task.users
      return [task.user_id, userData?.instagram_username ?? null]
    })
  )

  const allActiveTasksWithActions = attachActions(rawTasks, relatedActions)

  // Filter out tasks the user has already attempted (approved OR rejected).
  // Both outcomes lock the user out of re-trying the same task.
  const availableTasks = allActiveTasksWithActions.filter((task) => {
    if (task.user_id === user.id) {
      return false
    }

    const hasAttempt = task.actions.some(
      (action) => action.completed_by_user === user.id,
    )
    return !hasAttempt
  })

  const currentTask = availableTasks[0] ?? null
  const currentUserAction = currentTask?.actions.find((action) => action.completed_by_user === user.id) ?? null
  const currentTaskForCard = currentTask
    ? {
        ...currentTask,
        users: { instagram_username: getTaskUsername(currentTask, usernameByUserId) },
      }
    : null

  return (
    <div className="max-w-4xl mx-auto space-y-12 py-8 px-4">
      {/* 1. Page Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
          Earn Points
        </div>
        <h1 className="text-4xl font-black tracking-tight text-slate-900 md:text-5xl">
          Task Dashboard
        </h1>
        <p className="text-lg font-medium text-slate-500 max-w-2xl mx-auto">
          Complete tasks with verified proof to earn points. Only genuine completions are rewarded.
        </p>
      </div>

      {!profileReady && (
        <div className="rounded-3xl border border-amber-200 bg-amber-50 px-6 py-4 text-amber-950">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <UserCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="font-bold text-sm">Connect Instagram before earning</p>
                <p className="mt-1 text-sm text-amber-900">
                  API verification requires a connected Business or Creator account. Manual username alone is not enough.
                </p>
              </div>
            </div>
            <Link
              href={ROUTES.PROFILE}
              className="inline-flex shrink-0 items-center justify-center rounded-full bg-amber-900 px-5 py-2 text-sm font-semibold text-white"
            >
              Complete profile
            </Link>
          </div>
        </div>
      )}

      {params?.created === '1' && (
        <div className="rounded-3xl border border-emerald-100 bg-emerald-50 px-6 py-4 text-emerald-800 shadow-sm animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
            <p className="font-bold text-sm">Campaign launched successfully! Your task is now live.</p>
          </div>
        </div>
      )}

      {/* 2. Primary Task Area */}
      <div className="w-full">
        {currentTaskForCard ? (
          <TaskCard
            task={currentTaskForCard}
            queueCount={availableTasks.length}
            previousAttempt={currentUserAction}
          />
        ) : (
          <div className="rounded-[3rem] border border-slate-200 bg-white py-24 text-center shadow-xl shadow-slate-200/50">
            <Inbox className="mx-auto h-20 w-20 text-slate-200" />
            <h3 className="mt-6 text-2xl font-black text-slate-900">Queue is Clear</h3>
            <p className="mt-2 text-slate-500 font-medium">There are no new tasks available right now. Check back soon!</p>
          </div>
        )}
      </div>

      {/* 4. Steps / Explanation Section */}
      <div className="pt-16 border-t border-slate-100">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-black text-slate-900">How to use this dashboard</h2>
          <p className="text-slate-500 font-medium mt-1 text-sm">Real verification via Meta Graph API — no timers.</p>
        </div>

        <div className="grid md:grid-cols-4 gap-6">
          {[
            {
              step: '01',
              title: 'Connect Instagram',
              desc: 'Link your Business/Creator account on your profile page.',
              icon: UserCircle2,
              color: 'bg-violet-50 text-violet-600',
            },
            {
              step: '02',
              title: 'Complete action',
              desc: 'Follow the profile or like the post on Instagram.',
              icon: Sparkles,
              color: 'bg-amber-50 text-amber-600',
            },
            {
              step: '03',
              title: 'Verify via API',
              desc: 'Follows are checked in the owner\'s follower list. Likes use a unique comment code on the post.',
              icon: ExternalLinkIcon,
              color: 'bg-sky-50 text-sky-600',
            },
            {
              step: '04',
              title: 'Earn points',
              desc: 'Points are awarded only when Meta confirms the action. Failed verification locks the task.',
              icon: CheckCircle2,
              color: 'bg-emerald-50 text-emerald-600',
            },
          ].map((item, idx) => (
            <div key={idx} className="group relative rounded-3xl border border-slate-100 bg-white p-6 transition-all hover:border-indigo-100 hover:shadow-xl hover:shadow-indigo-500/5">
              <div className="absolute -top-4 left-6 flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900 text-[10px] font-black text-white">
                {item.step}
              </div>
              <div className={`mt-2 flex h-12 w-12 items-center justify-center rounded-2xl ${item.color} group-hover:scale-110 transition-transform`}>
                <item.icon className="h-6 w-6" />
              </div>
              <h4 className="mt-4 text-lg font-black text-slate-900">{item.title}</h4>
              <p className="mt-2 text-sm font-medium text-slate-500 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
