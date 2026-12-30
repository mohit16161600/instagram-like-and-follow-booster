'use server'

import { reportProjectIssueWithUserContext } from '@/lib/alerts/report'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import {
  instagramUnavailableMessage,
  serviceUnavailableMessage,
} from '@/lib/errors/user-messages'
import { revalidatePath } from 'next/cache'
import { CACHE_PATHS } from '@/lib/constants/app'
import {
  buildInstagramOAuthUrl,
  createOAuthState,
  exchangeCodeForUserToken,
  fetchInstagramBusinessAccount,
  isInstagramApiConfigured,
} from '@/lib/instagram/config'

export async function getInstagramConnectUrl() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  if (!isInstagramApiConfigured()) {
    reportProjectIssueWithUserContext({
      severity: 'warning',
      category: 'instagram',
      action: 'connect-url',
      userMessage: instagramUnavailableMessage(),
      detail: 'User tried to connect Instagram but Meta API is not configured on the server.',
    })
    return { error: instagramUnavailableMessage() }
  }

  const state = createOAuthState(user.id)
  return { url: buildInstagramOAuthUrl(state) }
}

export async function disconnectInstagram() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const { error } = await createServiceClient()
    .from('users')
    .update({
      instagram_ig_user_id: null,
      instagram_access_token: null,
      instagram_token_expires_at: null,
      instagram_connected_at: null,
    })
    .eq('id', user.id)

  if (error) {
    reportProjectIssueWithUserContext({
      category: 'instagram',
      action: 'disconnect',
      detail: error.message,
      userMessage: serviceUnavailableMessage(),
    })
    return { error: serviceUnavailableMessage() }
  }

  revalidatePath(CACHE_PATHS.PROFILE)
  revalidatePath(CACHE_PATHS.TASKS_FEED)
  return { success: true }
}

export async function saveInstagramConnectionFromOAuth(code: string, userId: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // The save bypasses RLS, so only the user who started the flow may finish it.
  if (user?.id !== userId) {
    throw new Error('Please sign in with the account that started the Instagram connection.')
  }

  const { accessToken, expiresIn } = await exchangeCodeForUserToken(code)
  const igAccount = await fetchInstagramBusinessAccount(accessToken, expiresIn)

  const { error } = await createServiceClient()
    .from('users')
    .update({
      instagram_ig_user_id: igAccount.igUserId,
      instagram_username: igAccount.username,
      instagram_access_token: igAccount.accessToken,
      instagram_token_expires_at: igAccount.tokenExpiresAt.toISOString(),
      instagram_connected_at: new Date().toISOString(),
      profile_link: `https://www.instagram.com/${igAccount.username}/`,
    })
    .eq('id', userId)

  if (error) {
    throw new Error(error.message)
  }
}
