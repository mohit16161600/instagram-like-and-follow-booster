'use server'

import { reportProjectIssueWithUserContext } from '@/lib/alerts/report'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { CACHE_PATHS, POINTS } from '@/lib/constants/app'
import { serviceUnavailableMessage } from '@/lib/errors/user-messages'
import { isValidInstagramUsername } from '@/lib/validation/instagram'

function reportAdminFailure(action: string, targetUserId: string, detail: string) {
  reportProjectIssueWithUserContext({
    category: 'admin',
    action,
    detail,
    userMessage: serviceUnavailableMessage(),
    metadata: { targetUserId },
  })
}

export async function updateUserSettings(formData: FormData) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { data: me } = await supabase.from('users').select('role').eq('id', user.id).single()
  if (me?.role !== 'admin') return { error: 'Unauthorized' }

  const admin = createServiceClient()

  const userId = formData.get('user_id')
  const action = formData.get('action')

  if (typeof userId !== 'string' || !userId || typeof action !== 'string') {
    return { error: 'Invalid request.' }
  }

  if (userId === user.id && (action === 'ban' || action === 'role')) {
    return { error: 'You cannot change your own admin role or banned status.' }
  }

  if (action === 'ban') {
    const isBanned = formData.get('banned') === 'true'
    const { error } = await admin.from('users').update({ banned: !isBanned }).eq('id', userId)
    if (error) {
      reportAdminFailure('ban', userId, error.message)
      return { error: serviceUnavailableMessage() }
    }
  } else if (action === 'points') {
    const raw = formData.get('points')
    const newPoints = typeof raw === 'string' ? parseInt(raw, 10) : Number.NaN
    if (!Number.isFinite(newPoints) || newPoints < 0 || newPoints > POINTS.MAX_ADMIN_ADJUST) {
      return { error: `Points must be a whole number between 0 and ${POINTS.MAX_ADMIN_ADJUST.toLocaleString()}.` }
    }
    const { error } = await admin.from('users').update({ points: newPoints }).eq('id', userId)
    if (error) {
      reportAdminFailure('points', userId, error.message)
      return { error: serviceUnavailableMessage() }
    }
  } else if (action === 'email') {
    const newEmail = formData.get('email')
    if (typeof newEmail !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
      return { error: 'Please enter a valid email address.' }
    }
    const { error } = await admin.from('users').update({ email: newEmail }).eq('id', userId)
    if (error) {
      reportAdminFailure('email', userId, error.message)
      return { error: serviceUnavailableMessage() }
    }
  } else if (action === 'instagram_username') {
    const newUsername = formData.get('instagram_username')
    if (typeof newUsername !== 'string') {
      return { error: 'Invalid username.' }
    }
    const cleaned = newUsername.trim().replace(/^@+/, '')
    if (cleaned && !isValidInstagramUsername(cleaned)) {
      return { error: 'Instagram username can only contain letters, numbers, dots and underscores.' }
    }
    const { error } = await admin
      .from('users')
      .update({ instagram_username: cleaned || null })
      .eq('id', userId)
    if (error) {
      reportAdminFailure('instagram_username', userId, error.message)
      return { error: serviceUnavailableMessage() }
    }
  } else if (action === 'role') {
    const newRole = formData.get('role')
    if (newRole === 'admin' || newRole === 'user') {
      const { error } = await admin.from('users').update({ role: newRole }).eq('id', userId)
      if (error) {
        reportAdminFailure('role', userId, error.message)
        return { error: serviceUnavailableMessage() }
      }
    } else {
      return { error: 'Invalid role.' }
    }
  } else {
    return { error: 'Unknown action.' }
  }

  revalidatePath(CACHE_PATHS.ADMIN)
  return { success: true }
}
