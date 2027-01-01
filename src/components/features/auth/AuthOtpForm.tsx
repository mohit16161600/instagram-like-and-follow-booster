'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { CircleAlert, Loader2, MailWarning } from 'lucide-react'
import { sendOTP, verifyOTP } from '@/lib/actions/auth'
import { OTP_COOLDOWN_SECONDS, POINTS } from '@/lib/constants/app'
import { ROUTES } from '@/lib/constants/routes'

type AuthMode = 'login' | 'register'

const COPY = {
  login: {
    title: 'Log in',
    intro: 'Enter your email and we will send you a login code. No password needed.',
    submitOtp: 'Log in',
    altPrompt: 'New here?',
    altLink: 'Create an account',
    altHref: ROUTES.REGISTER,
  },
  register: {
    title: 'Create your account',
    intro: `Enter your email and we will send you a code. You start with ${POINTS.STARTING_BALANCE} points.`,
    submitOtp: 'Create account',
    altPrompt: 'Already have an account?',
    altLink: 'Log in',
    altHref: ROUTES.LOGIN,
  },
} as const

export default function AuthOtpForm({ mode }: { mode: AuthMode }) {
  const copy = COPY[mode]
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState<'email' | 'otp'>('email')
  const [error, setError] = useState('')
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown <= 0) return
    const interval = window.setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000)
    return () => window.clearInterval(interval)
  }, [cooldown])

  async function requestCode() {
    setLoading(true)
    setError('')

    try {
      const formData = new FormData()
      formData.set('email', email)
      const res = await sendOTP(formData)

      if (res?.error) {
        setError(res.error)
      } else {
        setStep('otp')
        setCooldown(OTP_COOLDOWN_SECONDS)
      }
    } catch {
      setError('We could not send a login code right now. Please try again in a few minutes.')
    } finally {
      setLoading(false)
    }
  }

  async function handleVerifyOtp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const formData = new FormData(e.currentTarget)
    formData.append('email', email)
    const res = await verifyOTP(formData)

    if (res?.error) {
      setError(res.error)
      setLoading(false)
    }
  }

  const errorNotice = error && (
    <div role="alert" className="notice notice-error">
      <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden />
      <span>{error}</span>
    </div>
  )

  if (step === 'otp') {
    return (
      // Different keys, or React reuses the email box here and the code field starts with the email in it.
      <form key="otp" className="space-y-6" onSubmit={handleVerifyOtp}>
        <div>
          <h1 className="display text-4xl sm:text-5xl">Enter your code</h1>
          <p className="mt-4 leading-7 text-muted">
            We sent it to <strong className="font-semibold break-all text-ink">{email}</strong>.
          </p>
        </div>

        <p className="notice notice-warning">
          <MailWarning className="mt-0.5 size-5 shrink-0" aria-hidden />
          <span>
            <strong className="font-semibold">Note:</strong> Please check your Spam folder too. The code sometimes lands
            there.
          </span>
        </p>

        {errorNotice}

        <div>
          <label htmlFor="token" className="label">
            Code from the email
          </label>
          <input
            id="token"
            name="token"
            type="text"
            required
            autoFocus
            autoComplete="one-time-code"
            inputMode="numeric"
            pattern="\d{6,8}"
            maxLength={8}
            title="Enter the 6-8 digit code from the email"
            className="field mt-2 min-h-16 text-center font-mono text-3xl tracking-[0.3em]"
          />
        </div>

        <button type="submit" disabled={loading} className="btn btn-primary btn-lg w-full">
          {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
          {copy.submitOtp}
        </button>

        <div className="flex flex-wrap justify-between gap-3 text-sm">
          <button
            type="button"
            onClick={requestCode}
            disabled={loading || cooldown > 0}
            className="link cursor-pointer disabled:cursor-default disabled:font-normal disabled:text-muted disabled:no-underline"
          >
            {cooldown > 0 ? `Send again in ${cooldown}s` : 'Send a new code'}
          </button>
          <button type="button" onClick={() => setStep('email')} className="link cursor-pointer">
            Change email
          </button>
        </div>
      </form>
    )
  }

  return (
    <form
      key="email"
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault()
        void requestCode()
      }}
    >
      <div>
        <h1 className="display text-4xl sm:text-5xl">{copy.title}</h1>
        <p className="mt-4 leading-7 text-muted">{copy.intro}</p>
      </div>

      {errorNotice}

      <div>
        <label htmlFor="email" className="label">
          Email address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="field mt-2"
          placeholder="you@example.com"
        />
      </div>

      <button type="submit" disabled={loading || cooldown > 0} className="btn btn-primary btn-lg w-full">
        {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
        {cooldown > 0 ? `Send again in ${cooldown}s` : 'Send code'}
      </button>

      <p className="text-center text-sm text-muted">
        {copy.altPrompt}{' '}
        <Link href={copy.altHref} className="link">
          {copy.altLink}
        </Link>
      </p>
    </form>
  )
}
