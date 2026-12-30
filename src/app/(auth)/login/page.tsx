import type { Metadata } from 'next'
import AuthOtpForm from '@/components/features/auth/AuthOtpForm'

export const metadata: Metadata = { title: 'Log in' }

export default function LoginPage() {
  return <AuthOtpForm mode="login" />
}
