'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Info, KeyRound, Loader2, Mail } from 'lucide-react'
import { sendOTP, verifyOTP } from '@/lib/actions/auth'
import { OTP_COOLDOWN_SECONDS } from '@/lib/constants/app'
import { ROUTES } from '@/lib/constants/routes'

type AuthMode = 'login' | 'register'

type AuthOtpFormProps = {
  mode: AuthMode
}

const COPY = {
  login: {
    emailTitle: 'Sign in to your account',
    otpTitle: 'Verify your email',
    submitEmail: 'Send Login Code',
    submitOtp: 'Verify & Login',
    altPrompt: "Don't have an account?",
    altLink: 'Sign up',
    altHref: ROUTES.REGISTER,
    accent: 'blue',
  },
  register: {
    emailTitle: 'Create a new account',
    otpTitle: 'Verify your email',
    submitEmail: 'Get Sign Up Code',
    submitOtp: 'Verify & Create Account',
    altPrompt: 'Already have an account?',
    altLink: 'Sign in',
    altHref: ROUTES.LOGIN,
    accent: 'green',
  },
} as const

export default function AuthOtpForm({ mode }: AuthOtpFormProps) {
  const copy = COPY[mode]
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState<'email' | 'otp'>('email')
  const [error, setError] = useState('')
  const [cooldown, setCooldown] = useState(0)

  const buttonClass =
    copy.accent === 'blue'
      ? 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500'
      : 'bg-green-600 hover:bg-green-700 focus:ring-green-500'
  const linkClass =
    copy.accent === 'blue'
      ? 'text-blue-600 hover:text-blue-500'
      : 'text-green-600 hover:text-green-500'

  useEffect(() => {
    if (cooldown <= 0) return
    const interval = window.setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000)
    return () => window.clearInterval(interval)
  }, [cooldown])

  async function handleSendOtp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const formData = new FormData(e.currentTarget)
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

  return (
    <>
      <div>
        <h3 className="text-center text-xl font-semibold text-gray-800">
          {step === 'email' ? copy.emailTitle : copy.otpTitle}
        </h3>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          <Info className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {step === 'email' ? (
        <form className="mt-8 space-y-6" onSubmit={handleSendOtp}>
          <div>
            <label htmlFor="email" className="sr-only">
              Email address
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <Mail className="h-5 w-5 text-gray-400" />
              </div>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="relative block w-full appearance-none rounded-lg border border-gray-300 px-3 py-3 pl-10 text-gray-900 placeholder-gray-500 focus:z-10 focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm"
                placeholder="Email address"
              />
            </div>
            {mode === 'register' && (
              <p className="mt-2 text-xs text-gray-500">
                We&apos;ll send you a secure code to confirm your email.
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading || cooldown > 0}
            className={`group relative flex w-full justify-center rounded-lg border border-transparent px-4 py-3 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-70 ${buttonClass}`}
          >
            {loading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : cooldown > 0 ? (
              `Resend in ${cooldown}s`
            ) : (
              copy.submitEmail
            )}
          </button>

          <div className="text-center text-sm text-gray-600">
            {copy.altPrompt}{' '}
            <Link href={copy.altHref} className={`font-medium ${linkClass}`}>
              {copy.altLink}
            </Link>
          </div>
        </form>
      ) : (
        <form className="mt-8 space-y-6" onSubmit={handleVerifyOtp}>
          <div>
            <p className="mb-4 text-center text-sm text-gray-600">
              We&apos;ve sent a one-time password to <strong>{email}</strong>
            </p>
            <label htmlFor="token" className="sr-only">
              Auth Code
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <KeyRound className="h-5 w-5 text-gray-400" />
              </div>
              <input
                id="token"
                name="token"
                type="text"
                required
                inputMode="numeric"
                pattern="\d{6,8}"
                maxLength={8}
                className="relative block w-full appearance-none rounded-lg border border-gray-300 px-3 py-3 pl-10 text-gray-900 placeholder-gray-500 focus:z-10 focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm"
                placeholder="Enter 6-8 digit code"
                title="Enter the 6-8 digit code from the email"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`group relative flex w-full justify-center rounded-lg border border-transparent px-4 py-3 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-70 ${buttonClass}`}
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : copy.submitOtp}
          </button>

          <div className="text-center text-sm">
            <button type="button" onClick={() => setStep('email')} className={`font-medium ${linkClass}`}>
              Use a different email
            </button>
          </div>
        </form>
      )}
    </>
  )
}
