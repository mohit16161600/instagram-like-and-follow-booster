'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  CheckCircle2,
  ExternalLink,
  Heart,
  Instagram,
  Layers3,
  Loader2,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from 'lucide-react'
import { beginTaskVerification, verifyTaskCompletion } from '@/lib/actions/tasks'
import { POINTS } from '@/lib/constants/app'
import { ROUTES } from '@/lib/constants/routes'
import type { TaskCardProps } from '@/types/tasks'

export default function TaskCard({ task, queueCount, previousAttempt }: TaskCardProps) {
  const router = useRouter()
  const [feedback, setFeedback] = useState(
    previousAttempt?.status === 'rejected' ? previousAttempt.review_notes ?? '' : '',
  )
  const [successMessage, setSuccessMessage] = useState('')
  const [isOpeningTask, setIsOpeningTask] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)
  const [sessionToken, setSessionToken] = useState('')
  const [verificationCode, setVerificationCode] = useState('')
  const [stepStarted, setStepStarted] = useState(false)

  const reward = task.task_type === 'follow' ? POINTS.REWARD_FOLLOW : POINTS.REWARD_LIKE
  const Icon = task.task_type === 'follow' ? UserPlus : Heart
  const isFollow = task.task_type === 'follow'

  useEffect(() => {
    setSessionToken('')
    setVerificationCode('')
    setStepStarted(false)
    setFeedback(previousAttempt?.status === 'rejected' ? previousAttempt.review_notes ?? '' : '')
    setSuccessMessage('')
  }, [task.id, previousAttempt?.review_notes, previousAttempt?.status])

  async function handleStartTask() {
    if (isOpeningTask || isVerifying) return

    setIsOpeningTask(true)
    setFeedback('')
    setSuccessMessage('')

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

      window.open(task.instagram_link, '_blank', 'noopener,noreferrer')
      setStepStarted(true)

      if (session.taskType === 'like' && session.verificationCode && session.sessionToken) {
        setVerificationCode(session.verificationCode)
        setSessionToken(session.sessionToken)
      }
    } finally {
      setIsOpeningTask(false)
    }
  }

  async function handleVerify() {
    if (!stepStarted) {
      setFeedback('Step 1: Open the Instagram target and complete the action first.')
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

      if (result?.error) {
        setFeedback(result.error)
        return
      }

      setSuccessMessage(`Verified via Instagram API! +${reward} point${reward > 1 ? 's' : ''} added.`)
      router.refresh()
    } finally {
      setIsVerifying(false)
    }
  }

  return (
    <section className="overflow-hidden rounded-[2.5rem] border border-slate-200 bg-white shadow-2xl shadow-slate-200/60">
      <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/50 px-8 py-4">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-2xl ${isFollow ? 'bg-indigo-600 text-white' : 'bg-rose-600 text-white'}`}
          >
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400">API-verified task</p>
            <p className="text-xs font-bold text-slate-900">@{task.users?.instagram_username || 'anonymous'}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl bg-indigo-50 px-3 py-1.5 text-indigo-700">
            <Sparkles className="h-4 w-4" />
            <span className="text-sm font-bold">+{reward} pts</span>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-1.5 text-slate-600">
            <Layers3 className="h-4 w-4 text-slate-400" />
            <span className="text-sm font-bold">{queueCount} in queue</span>
          </div>
        </div>
      </div>

      <div className="grid divide-y lg:grid-cols-2 lg:divide-x lg:divide-y-0">
        <div className="space-y-6 p-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white">
            <ShieldCheck className="h-3 w-3" />
            Instagram Graph API
          </div>
          <h2 className="text-3xl font-black text-slate-900">
            {isFollow ? 'Follow verification' : 'Like verification'}
          </h2>
          <p className="text-sm leading-6 text-slate-600">
            {isFollow
              ? 'We check the task owner followers list on Instagram. You only pass if your connected account truly follows them.'
              : 'Instagram does not expose who liked a post. You must like the post and comment a unique code — we verify that comment via the Instagram API.'}
          </p>

          <ol className="space-y-3 text-sm">
            <li className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <span className="font-bold text-slate-900">1.</span> Connect Instagram in Profile (Business/Creator)
            </li>
            <li className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <span className="font-bold text-slate-900">2.</span>{' '}
              {isFollow ? 'Follow the target profile on Instagram' : 'Like the post on Instagram'}
            </li>
            <li className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <span className="font-bold text-slate-900">3.</span>{' '}
              {isFollow
                ? 'Click Verify — we scan the followers list'
                : `Comment this code on the post: ${verificationCode || 'shown after Step 1'}`}
            </li>
          </ol>

          <button
            type="button"
            onClick={handleStartTask}
            disabled={isOpeningTask || isVerifying}
            className="flex w-full items-center justify-center gap-3 rounded-[1.5rem] bg-slate-900 py-4 text-base font-bold text-white transition hover:bg-slate-800 disabled:opacity-50"
          >
            {isOpeningTask ? <Loader2 className="h-5 w-5 animate-spin" /> : <ExternalLink className="h-5 w-5" />}
            Step 1 · Open Instagram & start
          </button>
        </div>

        <div className="flex flex-col justify-center space-y-5 p-8">
          {verificationCode && (
            <div className="rounded-2xl border-2 border-dashed border-rose-300 bg-rose-50 p-5 text-center">
              <p className="text-xs font-bold uppercase tracking-wider text-rose-800">Comment this code on the post</p>
              <p className="mt-2 font-mono text-3xl font-black text-rose-950">{verificationCode}</p>
            </div>
          )}

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
            <div className="flex items-start gap-3">
              <Instagram className="mt-0.5 h-5 w-5 text-emerald-700" />
              <p className="text-sm text-emerald-900">
                Verification uses Meta Instagram Graph API — not timers or honor system. Wrong attempts lock the task.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleVerify}
            disabled={!stepStarted || isVerifying || isOpeningTask}
            className="flex w-full items-center justify-center gap-3 rounded-[1.5rem] bg-emerald-600 py-4 text-lg font-black text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isVerifying ? (
              <>
                <Loader2 className="h-6 w-6 animate-spin" />
                Checking Instagram...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-6 w-6" />
                Step 2 · Verify with Instagram API
              </>
            )}
          </button>

          {feedback && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700">
              {feedback}
              {(feedback.includes('Connect') || feedback.includes('Profile')) && (
                <Link href={ROUTES.PROFILE} className="mt-2 block font-bold underline">
                  Open Profile → Connect Instagram
                </Link>
              )}
            </div>
          )}

          {successMessage && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">
              {successMessage}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
