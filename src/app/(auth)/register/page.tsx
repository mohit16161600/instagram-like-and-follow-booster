import type { Metadata } from 'next'
import AuthOtpForm from '@/components/features/auth/AuthOtpForm'

export const metadata: Metadata = { title: 'Sign up' }

export default function RegisterPage() {
  return <AuthOtpForm mode="register" />
}
