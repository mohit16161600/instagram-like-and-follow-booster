'use server'

import { reportAuthIssue } from '@/lib/alerts/report'
import { createClient } from '@/lib/supabase/server'
import {
  authUnavailableMessage,
  handleUserFacingFailure,
  hasSupabaseConfig,
} from '@/lib/errors/user-messages'
import { redirect } from 'next/navigation'
import { ROUTES } from '@/lib/constants/routes'

export async function sendOTP(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim()
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: 'Please enter a valid email address.' }
  }

  if (!hasSupabaseConfig()) {
    reportAuthIssue('sendOTP', {
      userEmail: email,
      userMessage: authUnavailableMessage(),
      detail: 'Supabase environment variables are missing or invalid on the server.',
      severity: 'critical',
    })
    return { error: authUnavailableMessage() }
  }

  try {
    const supabase = await createClient()
    const redirectTo = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: true,
        emailRedirectTo: redirectTo,
      },
    })

    if (error) {
      reportAuthIssue('sendOTP', {
        userEmail: email,
        userMessage: authUnavailableMessage(),
        detail: error.message,
        severity: 'error',
      })
      return { error: authUnavailableMessage() }
    }

    return { success: true, email }
  } catch (error) {
    return {
      error: handleUserFacingFailure(error, {
        category: 'auth',
        action: 'sendOTP',
        kind: 'auth',
        userEmail: email,
      }),
    }
  }
}

export async function verifyOTP(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim()
  const token = String(formData.get('token') ?? '').trim()

  if (!email || !token) {
    return { error: 'Email and verification code are required.' }
  }

  try {
    const supabase = await createClient()

    const { error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: 'email',
    })

    if (error) {
      // Wrong/expired code is normal user error — no operator alert.
      console.error('[auth/verifyOTP]', error.message)
      return { error: 'Invalid or expired code. Please request a new one.' }
    }
  } catch (error) {
    return {
      error: handleUserFacingFailure(error, {
        category: 'auth',
        action: 'verifyOTP',
        kind: 'auth',
        userEmail: email,
      }),
    }
  }

  redirect(ROUTES.DASHBOARD)
}
