import type { Metadata } from 'next'
import AuthOtpForm from '@/components/features/auth/AuthOtpForm'

export const metadata: Metadata = {
  title: 'Log in',
  description: 'Log in to InstaExchange with a one-time code sent to your email. No password needed.',
}

export default function LoginPage() {
  return <AuthOtpForm mode="login" />
}
