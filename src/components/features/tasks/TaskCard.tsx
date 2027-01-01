'use client'

import { useEffect, useEffectEvent, useState } from 'react'
import { Check, Heart, Loader2, UserPlus } from 'lucide-react'
import ExchangeLoop from '@/components/layout/ExchangeLoop'
import { beginTaskVerification, skipTask, verifyTaskCompletion } from '@/lib/actions/tasks'
import { POINTS } from '@/lib/constants/app'
import type { QueueTask, TaskResult } from '@/lib/tasks/queue'

/** The task whose Instagram link was opened. Kept outside React, because a phone may drop this page meanwhile. */
const OPENED_TASK_KEY = 'opened-task'

export type TaskMessage = { kind: 'success' | 'error'; text: string }

type TaskCardProps = {
  task: QueueTask
  username: string | null
  onMessage: (message: TaskMessage | null) => void
}

export default function TaskCard({ task, username, onMessage }: TaskCardProps) {
  const [busy, setBusy] = useState<'start' | 'check' | 'skip' | null>(null)
  const [hasStarted, setHasStarted] = useState(false)
  const [hasOpened, setHasOpened] = useState(false)
  const [canRetry, setCanRetry] = useState(false)

  const isFollow = task.task_type === 'follow'
  const reward = isFollow ? POINTS.REWARD_FOLLOW : POINTS.REWARD_LIKE
  const Icon = isFollow ? UserPlus : Heart
  const owner = `@${task.instagram_username}`

  /** When an action takes the task out of the queue, its response already brings the next one. */
  async function run(name: typeof busy, action: () => Promise<TaskResult>) {
    setBusy(name)
    onMessage(null)

    try {
      const result = await action()
      if (result.error) onMessage({ kind: 'error', text: result.error })
      return result
    } catch {
      onMessage({ kind: 'error', text: 'No connection. Check your internet and try again.' })
      return null
    } finally {
      setBusy(null)
    }
  }

  async function handleStart() {
    const result = await run('start', () => beginTaskVerification(task.id))
    if (result?.success) setHasStarted(true)
  }

  function handleOpen() {
    sessionStorage.setItem(OPENED_TASK_KEY, task.id)
    setHasOpened(true)
    setCanRetry(false)
  }

  async function handleCheck() {
    const result = await run('check', () => verifyTaskCompletion(task.id))

    if (result?.reward) {
      onMessage({
        kind: 'success',
        text: `Confirmed. +${result.reward} ${result.reward === 1 ? 'point' : 'points'} added.`,
      })
    } else if (result?.restart) {
      setHasStarted(false)
      setHasOpened(false)
      setCanRetry(false)
    } else {
      // Only seen when the check itself broke: a failed or finished task has already left the screen.
      setCanRetry(true)
    }
  }

  const checkOnReturn = useEffectEvent(() => {
    if (document.visibilityState !== 'visible' || sessionStorage.getItem(OPENED_TASK_KEY) !== task.id) return
    sessionStorage.removeItem(OPENED_TASK_KEY)
    void handleCheck()
  })

  // Nobody presses a button to be checked: coming back from Instagram is the signal, also when the page had to reload.
  useEffect(() => {
    const onReturn = () => checkOnReturn()
    onReturn()
    document.addEventListener('visibilitychange', onReturn)
    return () => document.removeEventListener('visibilitychange', onReturn)
  }, [])

  return (
    <section className="card animate-rise overflow-hidden">
      <div className="sunset relative overflow-hidden p-6 sm:p-9">
        <ExchangeLoop className="absolute -top-20 -right-36 size-72 sm:-top-32 sm:-right-44 sm:size-96 text-night/15" strokeWidth={14} />
        <div className="relative flex flex-wrap items-end justify-between gap-x-8 gap-y-6">
          <div>
            <span className="flex size-16 items-center justify-center rounded-full bg-night text-gold">
              <Icon className="size-7" strokeWidth={2.5} aria-hidden />
            </span>
            <h2 className="display mt-6 text-3xl wrap-anywhere sm:text-5xl">
              {isFollow ? `Follow ${owner}` : `Like a post by ${owner}`}
            </h2>
            <p className="mt-3 font-medium">{task.queue_count} in queue</p>
          </div>
          <p className="display flex items-center gap-3 rounded-full bg-night py-3 pr-6 pl-3 text-xl text-ink tabular-nums">
            <span className="coin size-9" aria-hidden />+{reward} {reward === 1 ? 'point' : 'points'}
          </p>
        </div>
      </div>

      <ol className="p-6 sm:p-9">
        <li className="relative flex gap-5 pb-10">
          {/* The line that joins the two steps. */}
          <span className="absolute top-12 bottom-2 left-[1.3rem] w-1 rounded-full bg-line" aria-hidden />
          <StepMark number={1} isDone={hasOpened} />
          <div className="min-w-0 flex-1 pt-1.5">
            <h3 className="text-xl font-bold wrap-anywhere">
              {isFollow ? `Follow ${owner} on Instagram` : 'Like the post on Instagram'}
            </h3>
            <p className="mt-2 leading-7 wrap-anywhere text-muted">
              {username && (
                <>
                  Use <strong className="font-semibold text-ink">@{username}</strong>.{' '}
                </>
              )}
              You have 5 minutes after you press Start, and we check as soon as you come back.{' '}
              {isFollow ? 'Already follow them' : 'Already liked it'}? Skip this one, because the count will not go up.
            </p>

            {/* A real link, not window.open: phones only hand links to the Instagram app, and browsers block late popups. */}
            {busy === 'check' || canRetry ? (
              <button
                type="button"
                onClick={handleCheck}
                disabled={busy !== null}
                className="btn btn-primary btn-lg mt-5 max-sm:w-full"
              >
                {busy === 'check' && <Loader2 className="size-4 animate-spin" aria-hidden />}
                {busy === 'check' ? 'Checking Instagram' : 'Check again'}
              </button>
            ) : hasStarted ? (
              <a
                href={task.instagram_link}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleOpen}
                className={`btn btn-lg mt-5 max-sm:w-full ${hasOpened ? 'btn-secondary' : 'btn-primary'}`}
              >
                {hasOpened ? 'Open Instagram again' : 'Open Instagram'}
              </a>
            ) : (
              <button
                type="button"
                onClick={handleStart}
                disabled={busy !== null}
                className="btn btn-primary btn-lg mt-5 max-sm:w-full"
              >
                {busy === 'start' && <Loader2 className="size-4 animate-spin" aria-hidden />}
                {busy === 'start' ? 'Getting ready' : 'Start'}
              </button>
            )}
          </div>
        </li>

        <li className="flex gap-5">
          <StepMark number={2} isDone={false} />
          <div className="min-w-0 flex-1 pt-1.5">
            <h3 className="text-xl font-bold">Come back, we check it for you</h3>
            <p className="mt-2 leading-7 text-muted" role="status">
              {busy === 'check'
                ? `Checking the ${isFollow ? 'follower' : 'like'} count now. This can take about 10 seconds.`
                : `The check starts by itself when you return, so ${isFollow ? 'follow' : 'like'} first. If the ${isFollow ? 'follower' : 'like'} count did not go up, you get no points and the next task.`}
            </p>

            <button
              type="button"
              onClick={() => run('skip', () => skipTask(task.id))}
              disabled={busy !== null}
              title="No points, and this task will not come back"
              className="btn btn-secondary btn-lg mt-5 max-sm:w-full"
            >
              {busy === 'skip' && <Loader2 className="size-4 animate-spin" aria-hidden />}
              Skip for good
            </button>
          </div>
        </li>
      </ol>
    </section>
  )
}

function StepMark({ number, isDone }: { number: number; isDone: boolean }) {
  return (
    <span
      className={`display flex size-11 shrink-0 items-center justify-center rounded-full text-lg ${isDone ? 'bg-gold text-night' : 'bg-raised'}`}
    >
      {isDone ? <Check className="size-5" strokeWidth={3.5} aria-label="Done" /> : number}
    </span>
  )
}
