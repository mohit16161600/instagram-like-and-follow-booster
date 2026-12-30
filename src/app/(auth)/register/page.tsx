import type { Metadata } from 'next'
import AuthOtpForm from '@/components/features/auth/AuthOtpForm'
import { POINTS } from '@/lib/constants/app'

export const metadata: Metadata = {
  title: 'Create a free account',
  description: `Join the InstaExchange like exchange with your email. No password, no card, and ${POINTS.STARTING_BALANCE} points to start.`,
}

export default function RegisterPage() {
  return <AuthOtpForm mode="register" />
}
