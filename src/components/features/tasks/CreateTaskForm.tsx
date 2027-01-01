'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle2, CircleAlert, Heart, Loader2, UserPlus } from 'lucide-react'
import { createTask } from '@/lib/actions/tasks'
import { POINTS, type TaskType } from '@/lib/constants/app'
import { ROUTES } from '@/lib/constants/routes'

const { TASK_CREATE_COST, REWARD_FOLLOW, REWARD_LIKE } = POINTS

const OPTIONS = [
  { type: 'follow', label: 'Followers', amount: TASK_CREATE_COST / REWARD_FOLLOW, icon: UserPlus },
  { type: 'like', label: 'Likes', amount: TASK_CREATE_COST / REWARD_LIKE, icon: Heart },
] as const

type CreateTaskFormProps = {
  username: string | null
  points: number
  disabled: boolean
}

export default function CreateTaskForm({ username, points, disabled }: CreateTaskFormProps) {
  const router = useRouter()
  const [taskType, setTaskType] = useState<TaskType>('follow')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await createTask(new FormData(e.currentTarget))
    if (res?.error) {
      setError(res.error)
      setLoading(false)
      return
    }

    router.push(`${ROUTES.DASHBOARD}?created=1`)
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-8 p-6 sm:p-9">
      {error && (
        <div role="alert" className="notice notice-error">
          <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden />
          <span>{error}</span>
        </div>
      )}

      <fieldset>
        <legend className="text-xl font-bold">What do you want?</legend>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4">
          {OPTIONS.map(({ type, label, amount, icon: Icon }) => (
            <label
              key={type}
              className={`relative cursor-pointer rounded-2xl p-4 transition has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-gold sm:p-6 ${taskType === type ? 'sunset' : 'bg-raised hover:brightness-125'}`}
            >
              <input
                type="radio"
                name="task_type"
                value={type}
                checked={taskType === type}
                onChange={() => setTaskType(type)}
                className="sr-only"
              />
              <span className="flex items-start justify-between">
                <Icon className="size-8 sm:size-10" strokeWidth={2.5} aria-hidden />
                {taskType === type && <CheckCircle2 className="size-6 fill-night text-gold" aria-hidden />}
              </span>
              <span className="display mt-8 block text-5xl sm:text-7xl">{amount}</span>
              <span className="mt-2 block text-lg font-bold">{label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Follow tasks always point at the saved username; the server builds that link itself. */}
      <div>
        <label htmlFor="instagram_link" className="text-xl font-bold">
          {taskType === 'follow' ? 'Your profile' : 'Link to your post or reel'}
        </label>
        <input
          key={taskType}
          type="url"
          name="instagram_link"
          id="instagram_link"
          required
          readOnly={taskType === 'follow'}
          defaultValue={taskType === 'follow' && username ? `https://www.instagram.com/${username}/` : ''}
          placeholder={
            taskType === 'follow' ? 'https://www.instagram.com/yourname/' : 'https://www.instagram.com/p/...'
          }
          className="field mt-4"
        />
        <p className="mt-2 text-sm text-muted">
          {taskType === 'follow'
            ? 'This comes from your profile. It must be a Business or Creator account.'
            : `It must be a recent post by ${username ? `@${username}` : 'you'}, on a Business or Creator account, with the like count visible.`}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-7">
        <p className="flex items-center gap-3">
          <span className="coin size-10" aria-hidden />
          <span>
            <strong className="display block text-xl">{TASK_CREATE_COST} points</strong>
            <span className="text-sm text-muted">
              {points >= TASK_CREATE_COST ? `${points - TASK_CREATE_COST} left after this` : `You have ${points}`}
            </span>
          </span>
        </p>
        <button type="submit" disabled={disabled || loading} className="btn btn-primary btn-lg w-full sm:w-auto">
          {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
          Create task
        </button>
      </div>
    </form>
  )
}
