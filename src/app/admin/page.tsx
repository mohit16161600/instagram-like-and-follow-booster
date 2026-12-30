import { Search } from 'lucide-react'
import AdminFieldForm from '@/components/features/admin/AdminFieldForm'
import AdminSystemStatus from '@/components/features/admin/AdminSystemStatus'
import { ADMIN_USER_LIST_LIMIT } from '@/lib/constants/app'
import { ROUTES } from '@/lib/constants/routes'
import { formatDate } from '@/lib/format'
import { createClient } from '@/lib/supabase/server'
import { getSystemHealth } from '@/lib/system/health'

export const dynamic = 'force-dynamic'

const RECENT_LIMIT = 8

type AdminPageProps = {
  searchParams?: Promise<{ q?: string | string[] }>
}

export default async function AdminDashboardPage({ searchParams }: AdminPageProps) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const { data: me } = await supabase.from('users').select('role').eq('id', user.id).single()
  if (me?.role !== 'admin') {
    return <p className="notice notice-error">Only admins can open this page.</p>
  }

  // The term goes into a PostgREST filter string, so only email and username characters are kept.
  const q = String((await searchParams)?.q ?? '').replace(/[^\w.@+-]/g, '')

  let usersQuery = supabase
    .from('users')
    .select('id, email, instagram_username, instagram_ig_user_id, points, role, banned')
    .order('created_at', { ascending: false })
    .limit(ADMIN_USER_LIST_LIMIT)
  if (q) usersQuery = usersQuery.or(`email.ilike."%${q}%",instagram_username.ilike."%${q}%"`)

  const countOf = (table: 'users' | 'tasks' | 'actions') =>
    supabase.from(table).select('id', { count: 'exact', head: true })

  const [
    health,
    { count: usersCount, error: usersCountError },
    { count: connectedCount },
    { count: bannedCount },
    { count: tasksCount },
    { count: actionsCount },
    { data: users, error: usersListError },
    { data: recentTasks },
    { data: recentActions },
  ] = await Promise.all([
    getSystemHealth(),
    countOf('users'),
    countOf('users').not('instagram_ig_user_id', 'is', null),
    countOf('users').eq('banned', true),
    countOf('tasks'),
    countOf('actions'),
    usersQuery,
    supabase
      .from('tasks')
      .select('id, task_type, status, points_cost, created_at, users(instagram_username)')
      .order('created_at', { ascending: false })
      .limit(RECENT_LIMIT),
    supabase
      .from('actions')
      .select('id, status, points_earned, review_notes, created_at, tasks(task_type)')
      .order('created_at', { ascending: false })
      .limit(RECENT_LIMIT),
  ])

  const stats = [
    { label: 'Users', value: usersCount },
    { label: 'Instagram connected', value: connectedCount },
    { label: 'Banned', value: bannedCount },
    { label: 'Tasks created', value: tasksCount },
    { label: 'Verifications', value: actionsCount },
  ]

  return (
    <div className="space-y-6">
      <h1 className="display text-4xl sm:text-5xl">Admin</h1>

      {(usersCountError || usersListError) && (
        <p role="alert" className="notice notice-error">
          Some data could not be loaded. Refresh the page or try again later.
        </p>
      )}

      <dl className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {stats.map(({ label, value }) => (
          <div key={label} className="card flex flex-col justify-between gap-6 p-5 first:col-span-2 first:border-0 first:bg-gold first:text-night md:first:col-span-1">
            <dt className="text-sm font-semibold">{label}</dt>
            <dd className="display text-4xl tabular-nums lg:text-5xl">{value ?? '–'}</dd>
          </div>
        ))}
      </dl>

      <section>
        <h2 className="display mb-4 pt-2 text-xl">System status</h2>
        <AdminSystemStatus health={health} />
      </section>

      <section className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-5 py-4">
          <h2 className="display text-xl">Users</h2>
          <form action={ROUTES.ADMIN} role="search" className="flex w-full gap-2 sm:w-auto">
            <input
              type="search"
              name="q"
              defaultValue={q}
              aria-label="Search by email or Instagram username"
              placeholder="Email or username"
              className="field sm:w-64"
            />
            <button type="submit" aria-label="Search" className="btn btn-secondary px-3">
              <Search className="size-4" aria-hidden />
            </button>
          </form>
        </div>

        {users?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-line bg-raised text-left text-muted">
                <tr>
                  {['Email', 'Instagram username', 'Points', 'Role', 'Status'].map((heading) => (
                    <th key={heading} scope="col" className="px-5 py-3 font-medium whitespace-nowrap">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {users.map((u) => {
                  const isSelf = u.id === user.id
                  return (
                    <tr key={u.id}>
                      <td className="px-5 py-3">
                        <AdminFieldForm userId={u.id} action="email">
                          <input
                            type="email"
                            name="email"
                            aria-label={`Email of ${u.email}`}
                            defaultValue={u.email}
                            required
                            className="field w-60"
                          />
                        </AdminFieldForm>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <AdminFieldForm userId={u.id} action="instagram_username">
                            <input
                              type="text"
                              name="instagram_username"
                              aria-label={`Instagram username of ${u.email}`}
                              defaultValue={u.instagram_username ?? ''}
                              placeholder="Not set"
                              className="field w-40"
                            />
                          </AdminFieldForm>
                          {u.instagram_ig_user_id && (
                            <span className="badge bg-gold text-night">Connected</span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <AdminFieldForm userId={u.id} action="points">
                          <input
                            type="number"
                            name="points"
                            min={0}
                            aria-label={`Points of ${u.email}`}
                            defaultValue={u.points}
                            required
                            className="field w-24 tabular-nums"
                          />
                        </AdminFieldForm>
                      </td>
                      <td className="px-5 py-3">
                        {isSelf ? (
                          'Admin (you)'
                        ) : (
                          <AdminFieldForm userId={u.id} action="role">
                            <select
                              name="role"
                              aria-label={`Role of ${u.email}`}
                              defaultValue={u.role}
                              className="field w-28"
                            >
                              <option value="user">User</option>
                              <option value="admin">Admin</option>
                            </select>
                          </AdminFieldForm>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-between gap-4">
                          <span className={`badge ${u.banned ? 'bg-red-950 text-red-100' : ''}`}>
                            {u.banned ? 'Banned' : 'Active'}
                          </span>
                          {!isSelf && (
                            <AdminFieldForm
                              userId={u.id}
                              action="ban"
                              buttonLabel={u.banned ? 'Unban' : 'Ban'}
                              buttonClassName={`btn-secondary ${u.banned ? '' : 'text-rose'}`}
                              hiddenFields={{ banned: String(u.banned) }}
                            />
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="px-5 py-10 text-center text-sm text-muted">{q ? `No user matches “${q}”.` : 'No users yet.'}</p>
        )}
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <section className="card">
          <h2 className="display border-b border-line px-5 py-5 text-xl">Recent tasks</h2>
          {recentTasks?.length ? (
            <ul className="divide-y divide-line text-sm">
              {recentTasks.map((task) => {
                const owner = Array.isArray(task.users) ? task.users[0] : task.users
                return (
                  <li key={task.id} className="flex items-center justify-between gap-4 px-5 py-3">
                    <div>
                      <p className="font-medium">
                        {task.task_type === 'like' ? 'Like' : 'Follow'} task by @{owner?.instagram_username ?? 'unknown'}
                      </p>
                      <p className="text-muted">{formatDate(task.created_at)}</p>
                    </div>
                    <p className="text-right text-muted tabular-nums">
                      {task.status === 'completed' ? 'Finished' : `${task.points_cost} points left`}
                    </p>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="px-5 py-10 text-center text-sm text-muted">No tasks yet.</p>
          )}
        </section>

        <section className="card">
          <h2 className="display border-b border-line px-5 py-5 text-xl">Recent verifications</h2>
          {recentActions?.length ? (
            <ul className="divide-y divide-line text-sm">
              {recentActions.map((action) => {
                const task = Array.isArray(action.tasks) ? action.tasks[0] : action.tasks
                const isApproved = action.status === 'approved'
                return (
                  <li key={action.id} className="flex items-center justify-between gap-4 px-5 py-3">
                    <div>
                      <p className="font-medium">
                        {task?.task_type === 'like' ? 'Like' : 'Follow'} {isApproved ? 'approved' : 'rejected'}
                      </p>
                      <p className="text-muted">
                        {formatDate(action.created_at)}
                        {action.review_notes && `, ${action.review_notes}`}
                      </p>
                    </div>
                    {isApproved && (
                      <p className="display text-lg text-gold tabular-nums">+{action.points_earned}</p>
                    )}
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="px-5 py-10 text-center text-sm text-muted">No verifications yet.</p>
          )}
        </section>
      </div>
    </div>
  )
}
