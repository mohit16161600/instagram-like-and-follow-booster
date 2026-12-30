'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Check, CircleAlert, Copy, Heart, Loader2, UserPlus } from 'lucide-react'
import ExchangeLoop from '@/components/layout/ExchangeLoop'
import { beginTaskVerification, skipTask, verifyTaskCompletion } from '@/lib/actions/tasks'
import { POINTS } from '@/lib/constants/app'
import { ROUTES } from '@/lib/constants/routes'
import type { TaskCardProps } from '@/types/tasks'

export default function TaskCard({ task }: TaskCardProps) {
  const router = useRouter()
  const [feedback, setFeedback] = useState('')
  const [isOpeningTask, setIsOpeningTask] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)
  const [isSkipping, setIsSkipping] = useState(false)
  const [sessionToken, setSessionToken] = useState('')
  const [verificationCode, setVerificationCode] = useState('')
  const [stepStarted, setStepStarted] = useState(false)
  const [hasOpened, setHasOpened] = useState(false)
  const [copied, setCopied] = useState(false)

  const reward = task.task_type === 'follow' ? POINTS.REWARD_FOLLOW : POINTS.REWARD_LIKE
  const isFollow = task.task_type === 'follow'
  const Icon = isFollow ? UserPlus : Heart
  const owner = task.instagram_username ? `@${task.instagram_username}` : 'this creator'
  const isBusy = isOpeningTask || isVerifying || isSkipping

  async function handleStartTask() {
    if (isBusy) return

    setIsOpeningTask(true)
    setFeedback('')

    try {
      const session = await beginTaskVerification(task.id)

      if (session?.unavailable) {
        setFeedback('This task is no longer available.')
        router.refresh()
        return
      }

      if (session?.requiresInstagram) {
        setFeedback(session.error ?? 'Connect Instagram in Profile first.')
        return
      }

      if (session?.error) {
        setFeedback(session.error)
        return
      }

      setStepStarted(true)

      // Like tasks show the code first; the user opens Instagram once they have it.
      if (session.taskType === 'like' && session.verificationCode && session.sessionToken) {
        setVerificationCode(session.verificationCode)
        setSessionToken(session.sessionToken)
        return
      }

      window.open(task.instagram_link, '_blank', 'noopener,noreferrer')
      setHasOpened(true)
    } finally {
      setIsOpeningTask(false)
    }
  }

  async function handleVerify() {
    if (!hasOpened) {
      setFeedback('Open Instagram and finish the task first.')
      return
    }

    setIsVerifying(true)
    setFeedback('')

    try {
      const result = await verifyTaskCompletion(task.id, sessionToken)

      if (result?.requiresInstagram) {
        setFeedback(result.error ?? 'Connect Instagram in Profile.')
        return
      }

      if (result?.unavailable) {
        setFeedback('This task is no longer available.')
        router.refresh()
        return
      }

      // The next task replaces this card, so the page shows the outcome.
      if (result?.locked) {
        router.replace(`${ROUTES.TASKS_FEED}?result=locked`)
        return
      }

      if (result?.error) {
        setFeedback(result.error)
        return
      }

      router.replace(`${ROUTES.TASKS_FEED}?result=earned`)
    } finally {
      setIsVerifying(false)
    }
  }

  async function handleSkip() {
    if (isBusy) return

    setIsSkipping(true)
    setFeedback('')

    try {
      const result = await skipTask(task.id)
      if (result.error) {
        setFeedback(result.error)
        return
      }
      router.replace(ROUTES.TASKS_FEED)
    } finally {
      setIsSkipping(false)
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(verificationCode)
      setCopied(true)
    } catch {
      setFeedback('Could not copy the code. Please type it by hand.')
    }
  }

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
              {isFollow ? `Follow ${owner} on Instagram` : 'Like the post and comment your code'}
            </h3>
            <p className="mt-2 leading-7 text-muted">
              {isFollow
                ? 'Use the Instagram account you connected here.'
                : 'Instagram does not show us who liked a post, so the comment is how we check it.'}
            </p>

            {verificationCode && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-dashed border-gold bg-canvas p-3 pl-5">
                <p className="font-mono text-2xl font-bold tracking-wider text-gold">{verificationCode}</p>
                <button type="button" onClick={handleCopy} className="btn btn-secondary">
                  <Copy className="size-4" aria-hidden />
                  {copied ? 'Copied' : 'Copy code'}
                </button>
              </div>
            )}

            {/* Starting again would replace the code, so afterwards this is a plain link. Verify stays off
                until Instagram was opened, because there is only one try. */}
            {stepStarted ? (
              <a
                href={task.instagram_link}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setHasOpened(true)}
                className={`btn btn-lg mt-5 max-sm:w-full ${hasOpened ? 'btn-secondary' : 'btn-primary'}`}
              >
                {hasOpened ? 'Open Instagram again' : 'Open Instagram'}
              </a>
            ) : (
              <button
                type="button"
                onClick={handleStartTask}
                disabled={isBusy}
                className="btn btn-primary btn-lg mt-5 max-sm:w-full"
              >
                {isOpeningTask && <Loader2 className="size-4 animate-spin" aria-hidden />}
                {isFollow ? 'Open Instagram' : 'Get my code'}
              </button>
            )}
          </div>
        </li>

        <li className="flex gap-5">
          <StepMark number={2} isDone={false} />
          <div className="min-w-0 flex-1 pt-1.5">
            <h3 className="text-xl font-bold">Come back and verify</h3>
            <p className="mt-2 leading-7 text-muted">
              You get one try. If we do not find your {isFollow ? 'follow' : 'comment'}, the task is locked.
            </p>

            {feedback && (
              <div role="alert" className="notice notice-error mt-5">
                <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden />
                <div>
                  {feedback}
                  {(feedback.includes('Connect') || feedback.includes('Profile')) && (
                    <Link href={ROUTES.PROFILE} className="mt-1 block font-bold underline underline-offset-4">
                      Open profile
                    </Link>
                  )}
                </div>
              </div>
            )}

            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={handleVerify}
                disabled={!hasOpened || isBusy}
                className={`btn btn-lg ${hasOpened ? 'btn-primary' : 'btn-secondary'}`}
              >
                {isVerifying && <Loader2 className="size-4 animate-spin" aria-hidden />}
                {isVerifying ? 'Checking Instagram' : 'Verify'}
              </button>
              <button
                type="button"
                onClick={handleSkip}
                disabled={isBusy}
                title="No points, and this task will not come back"
                className="btn btn-ghost btn-lg"
              >
                {isSkipping && <Loader2 className="size-4 animate-spin" aria-hidden />}
                Skip for good
              </button>
            </div>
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
