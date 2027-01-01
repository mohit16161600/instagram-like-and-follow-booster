'use server'

import { revalidatePath } from 'next/cache'
import { reportProjectIssueWithUserContext } from '@/lib/alerts/report'
import { CACHE_PATHS } from '@/lib/constants/app'
import { serviceUnavailableMessage } from '@/lib/errors/user-messages'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { isValidInstagramUsername } from '@/lib/validation/instagram'

function profileFailure(detail: string) {
  reportProjectIssueWithUserContext({
    category: 'profile',
    action: 'updateProfile',
    detail,
    userMessage: serviceUnavailableMessage(),
  })
  return { error: serviceUnavailableMessage() }
}

export async function updateProfile(formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: 'Not authenticated' }

  const username = String(formData.get('instagram_username') ?? '')
    .trim()
    .replace(/^@+/, '')
    .toLowerCase()

  if (!isValidInstagramUsername(username)) {
    return { error: 'Please enter a valid Instagram username.' }
  }

  // Likes are looked up under the owner's username, so changing it would break their running tasks.
  const { count, error: countError } = await supabase
    .from('tasks')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .eq('status', 'active')

  if (countError) return profileFailure(countError.message)
  if (count) return { error: 'You can change your username once your active tasks are finished.' }

  const { error } = await createServiceClient()
    .from('users')
    .update({ instagram_username: username, profile_link: `https://www.instagram.com/${username}/` })
    .eq('id', user.id)

  if (error) return profileFailure(error.message)

  revalidatePath(CACHE_PATHS.PROFILE)
  revalidatePath(CACHE_PATHS.DASHBOARD)
  revalidatePath(CACHE_PATHS.TASKS_FEED)
  revalidatePath(CACHE_PATHS.CREATE_TASK)
  return { success: true }
}
