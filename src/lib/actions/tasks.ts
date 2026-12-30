'use server'

import { reportProjectIssueWithUserContext } from '@/lib/alerts/report'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import {
  instagramUnavailableMessage,
  serviceUnavailableMessage,
} from '@/lib/errors/user-messages'
import { revalidatePath } from 'next/cache'
import {
  CACHE_PATHS,
  POINTS,
  TASK_TYPES,
  VERIFICATION_INPUT_MAX_LENGTH,
  type TaskType,
} from '@/lib/constants/app'
import { isInstagramApiConfigured } from '@/lib/instagram/config'
import {
  findMediaIdForPostUrl,
  getExpectedFollowUsername,
  verifyFollowViaInstagramApi,
  verifyLikeViaCommentApi,
  type VerificationResult,
} from '@/lib/instagram/verify'
import { fetchNextTask } from '@/lib/tasks/queue'
import { validateTaskTarget } from '@/lib/validation/instagram'
import { createLikeVerificationSession, parseLikeVerificationSession } from '@/lib/verification/session'

function getTaskReward(taskType: string) {
  return taskType === 'follow' ? POINTS.REWARD_FOLLOW : POINTS.REWARD_LIKE
}

type InstagramProfile = {
  instagram_username: string | null
  instagram_ig_user_id: string | null
  instagram_access_token: string | null
  banned?: boolean | null
}

function isInstagramConnected(
  profile: InstagramProfile | null,
): profile is InstagramProfile & {
  instagram_ig_user_id: string
  instagram_access_token: string
  instagram_username: string
} {
  return Boolean(
    profile?.instagram_ig_user_id &&
      profile?.instagram_access_token &&
      profile?.instagram_username,
  )
}

function revalidateTaskPaths() {
  revalidatePath(CACHE_PATHS.DASHBOARD)
  revalidatePath(CACHE_PATHS.TASKS_FEED)
  revalidatePath(CACHE_PATHS.CREATE_TASK)
}

/** Closes this task for one user without paying. Never overwrites an existing attempt. */
async function closeTaskForUser(taskId: string, userId: string, note: string) {
  const { error } = await createServiceClient()
    .from('actions')
    .upsert(
      { task_id: taskId, completed_by_user: userId, points_earned: 0, status: 'rejected', review_notes: note },
      { onConflict: 'task_id,completed_by_user', ignoreDuplicates: true },
    )

  if (error) {
    reportProjectIssueWithUserContext({
      category: 'tasks',
      action: 'closeTaskForUser',
      detail: error.message,
      userMessage: serviceUnavailableMessage(),
      metadata: { taskId },
    })
  }

  revalidatePath(CACHE_PATHS.TASKS_FEED)
  return !error
}

export async function createTask(formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: 'Not authenticated' }

  if (!isInstagramApiConfigured()) {
    reportProjectIssueWithUserContext({
      severity: 'warning',
      category: 'tasks',
      action: 'createTask',
      userMessage: instagramUnavailableMessage(),
      detail: 'User tried to create a task but Meta Instagram API is not configured.',
    })
    return { error: instagramUnavailableMessage() }
  }

  const taskType = String(formData.get('task_type') ?? '').trim()
  const instagramLink = String(formData.get('instagram_link') ?? '').trim()
  const pointsCost = POINTS.TASK_CREATE_COST

  if (!TASK_TYPES.includes(taskType as TaskType)) {
    return { error: 'Please select a valid task type.' }
  }

  let parsedUrl: URL
  try {
    parsedUrl = new URL(instagramLink)
  } catch {
    return { error: 'Please enter a valid Instagram URL.' }
  }

  const targetValidationError = await validateTaskTarget(taskType, parsedUrl)
  if (targetValidationError) {
    return { error: targetValidationError }
  }

  const admin = createServiceClient()

  let { data: userData } = await admin
    .from('users')
    .select(
      'email, points, banned, instagram_ig_user_id, instagram_access_token, instagram_username, instagram_token_expires_at',
    )
    .eq('id', user.id)
    .single()

  if (!userData) {
    if (!user.email) {
      return { error: 'Your account is missing an email. Please sign out and sign back in.' }
    }

    const { data: insertedUser, error: userInsertError } = await admin
      .from('users')
      .upsert({ id: user.id, email: user.email }, { onConflict: 'id', ignoreDuplicates: false })
      .select(
        'email, points, banned, instagram_ig_user_id, instagram_access_token, instagram_username, instagram_token_expires_at',
      )
      .single()

    if (userInsertError) {
      reportProjectIssueWithUserContext({
        category: 'tasks',
        action: 'createTask/prepare-user',
        detail: userInsertError.message,
        userMessage: serviceUnavailableMessage(),
      })
      return { error: serviceUnavailableMessage() }
    }

    userData = insertedUser
  }

  if (!isInstagramConnected(userData)) {
    return {
      error:
        'Connect your Instagram Business/Creator account in Profile before creating tasks. This enables real follow/like verification.',
      requiresInstagram: true,
    }
  }

  const tokenExpiresAt = userData.instagram_token_expires_at
  if (tokenExpiresAt && new Date(tokenExpiresAt) <= new Date()) {
    return {
      error: 'Your Instagram connection has expired. Reconnect it in Profile before creating tasks.',
      requiresInstagram: true,
    }
  }

  const expectedUsername = getExpectedFollowUsername(parsedUrl.toString())
  if (taskType === 'follow' && expectedUsername !== userData.instagram_username?.toLowerCase()) {
    return {
      error: `Follow tasks must use your connected Instagram profile (@${userData.instagram_username}).`,
    }
  }

  let instagramMediaId: string | null = null
  if (taskType === 'like') {
    instagramMediaId = await findMediaIdForPostUrl(
      userData.instagram_access_token!,
      userData.instagram_ig_user_id!,
      parsedUrl.toString(),
    )

    if (!instagramMediaId) {
      return {
        error:
          'Could not find this post on your connected Instagram account. Use a post/reel from your own profile.',
      }
    }
  }

  if (userData?.banned) {
    return { error: 'Your account is restricted. Please contact support.' }
  }

  if (!userData || userData.points < pointsCost) {
    return { error: 'You need to earn at least 20 points before requesting followers or likes.' }
  }

  // Charges the points and inserts the task in one transaction (migration 004).
  const { data: newTaskId, error: taskError } = await admin.rpc('create_task', {
    p_user_id: user.id,
    p_task_type: taskType,
    p_instagram_link: parsedUrl.toString(),
    p_media_id: instagramMediaId,
    p_cost: pointsCost,
  })

  if (taskError || !newTaskId) {
    reportProjectIssueWithUserContext({
      category: 'tasks',
      action: 'createTask/insert',
      detail: taskError?.message ?? 'Points or ban status changed while creating the task.',
      userMessage: serviceUnavailableMessage(),
      metadata: { taskType, instagramLink: parsedUrl.toString() },
    })
    return { error: serviceUnavailableMessage() }
  }

  revalidateTaskPaths()
  return { success: true }
}

export async function beginTaskVerification(taskId: string) {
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
      category: 'tasks',
      action: 'beginTaskVerification',
      userMessage: instagramUnavailableMessage(),
      detail: 'User started task verification but Meta Instagram API is not configured.',
      metadata: { taskId },
    })
    return { error: instagramUnavailableMessage() }
  }

  const { data: profile } = await createServiceClient()
    .from('users')
    .select('instagram_username, instagram_ig_user_id, instagram_access_token, banned')
    .eq('id', user.id)
    .single()

  if (profile?.banned) {
    return { error: 'Your account is restricted. Please contact support.' }
  }

  if (!isInstagramConnected(profile)) {
    return {
      error: 'Connect your Instagram Business/Creator account in Profile before earning points.',
      requiresInstagram: true,
    }
  }

  // next_task only returns active tasks whose owner can be verified against.
  const { data: task } = await fetchNextTask(supabase)
  if (task?.id !== taskId) {
    revalidatePath(CACHE_PATHS.TASKS_FEED)
    return { unavailable: true }
  }

  if (task.task_type === 'like') {
    const { code, sessionToken } = createLikeVerificationSession(taskId, user.id)
    return {
      success: true,
      taskType: 'like',
      verificationCode: code,
      sessionToken,
      instructions: `Like the post, then comment exactly: ${code}`,
    }
  }

  return {
    success: true,
    taskType: 'follow',
    instructions: `Follow @${getExpectedFollowUsername(task.instagram_link) ?? 'target'} using your connected Instagram (@${profile.instagram_username}), then click Verify.`,
  }
}

/** Verifies follow/like via Instagram Graph API — no timers, no manual text guessing. */
export async function verifyTaskCompletion(taskId: string, sessionToken = '') {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: 'Not authenticated' }

  if (!isInstagramApiConfigured()) {
    reportProjectIssueWithUserContext({
      severity: 'warning',
      category: 'tasks',
      action: 'verifyTaskCompletion',
      userMessage: instagramUnavailableMessage(),
      detail: 'User verified a task but Meta Instagram API is not configured.',
      metadata: { taskId },
    })
    return { error: instagramUnavailableMessage() }
  }

  const admin = createServiceClient()

  const { data: completer } = await admin
    .from('users')
    .select('instagram_username, instagram_ig_user_id, instagram_access_token, banned')
    .eq('id', user.id)
    .single()

  if (completer?.banned) {
    return { error: 'Your account is restricted. Please contact support.' }
  }

  if (!isInstagramConnected(completer)) {
    return { error: 'Connect Instagram in Profile first.', requiresInstagram: true }
  }

  const { data: nextTask } = await fetchNextTask(supabase)
  if (nextTask && nextTask.id !== taskId) {
    return { error: 'Complete the current task in the queue first.' }
  }

  const { data: task, error: taskError } = await admin
    .from('tasks')
    .select('id, user_id, task_type, instagram_link, instagram_media_id, points_cost, status')
    .eq('id', taskId)
    .single()

  if (taskError || !task) {
    revalidatePath(CACHE_PATHS.TASKS_FEED)
    return { unavailable: true, error: 'This task is no longer available.' }
  }

  if (task.user_id === user.id) {
    return { error: 'You cannot complete your own task.' }
  }

  if (task.status !== 'active' || task.points_cost <= 0) {
    revalidatePath(CACHE_PATHS.TASKS_FEED)
    return { unavailable: true, error: 'This task has already been completed.' }
  }

  const { data: existingAction } = await admin
    .from('actions')
    .select('id, status')
    .eq('task_id', taskId)
    .eq('completed_by_user', user.id)
    .maybeSingle()

  if (existingAction) {
    return { error: 'You have already attempted this task.' }
  }

  const { data: owner } = await admin
    .from('users')
    .select('instagram_ig_user_id, instagram_access_token, instagram_username')
    .eq('id', task.user_id)
    .single()

  if (!isInstagramConnected(owner)) {
    return { error: 'Task creator Instagram is disconnected. Try another task.' }
  }

  let verificationProof = ''
  let failure: Extract<VerificationResult, { verified: false }> | null = null

  if (task.task_type === 'follow') {
    const expectedUsername = getExpectedFollowUsername(task.instagram_link)
    if (!expectedUsername) {
      return { error: 'Invalid follow task link.' }
    }

    const result = await verifyFollowViaInstagramApi({
      ownerAccessToken: owner.instagram_access_token,
      ownerIgUserId: owner.instagram_ig_user_id,
      completerIgUserId: completer.instagram_ig_user_id,
      completerUsername: completer.instagram_username,
      expectedTargetUsername: expectedUsername,
    })

    if (!result.verified) {
      failure = result
    } else {
      verificationProof = `follow:${expectedUsername}:by:${completer.instagram_username}`
    }
  } else if (task.task_type === 'like') {
    const session = parseLikeVerificationSession(taskId, user.id, sessionToken)
    if (!session.valid) {
      return { error: session.error }
    }

    if (!task.instagram_media_id) {
      return { error: 'Like task is missing media ID.' }
    }

    const result = await verifyLikeViaCommentApi({
      ownerAccessToken: owner.instagram_access_token,
      mediaId: task.instagram_media_id,
      completerUsername: completer.instagram_username,
      verificationCode: session.code,
    })

    if (!result.verified) {
      failure = result
    } else {
      verificationProof = `like:${task.instagram_media_id}:code:${session.code}`
    }
  } else {
    return { error: 'Unknown task type.' }
  }

  if (failure) {
    if (failure.reason === 'token_expired') {
      // next_task skips owners with an expired token until they reconnect.
      await admin
        .from('users')
        .update({ instagram_token_expires_at: new Date().toISOString() })
        .eq('id', task.user_id)
      revalidatePath(CACHE_PATHS.TASKS_FEED)
      return { unavailable: true, error: failure.error }
    }

    if (failure.reason === 'not_done') {
      await closeTaskForUser(taskId, user.id, failure.error)
      return { locked: true, error: failure.error }
    }

    return { error: failure.error }
  }

  // Records the action, pays the user and reduces the budget in one transaction (migration 004).
  const { data: reward, error: completeError } = await admin.rpc('complete_task', {
    p_task_id: taskId,
    p_user_id: user.id,
    p_reward: getTaskReward(task.task_type),
    p_proof: verificationProof.slice(0, VERIFICATION_INPUT_MAX_LENGTH),
  })

  if (completeError) {
    reportProjectIssueWithUserContext({
      category: 'tasks',
      action: 'verifyTaskCompletion/complete',
      detail: completeError.message,
      userMessage: serviceUnavailableMessage(),
      metadata: { taskId },
    })
    return { error: serviceUnavailableMessage() }
  }

  if (!reward) {
    revalidatePath(CACHE_PATHS.TASKS_FEED)
    return { unavailable: true, error: 'This task has already been completed.' }
  }

  revalidateTaskPaths()
  return { success: true, reward }
}

/** Moves the user past the current task, e.g. when it cannot be verified. No points. */
export async function skipTask(taskId: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: 'Not authenticated' }

  const { data: nextTask } = await fetchNextTask(supabase)
  if (nextTask?.id !== taskId) {
    revalidatePath(CACHE_PATHS.TASKS_FEED)
    return { success: true }
  }

  const closed = await closeTaskForUser(taskId, user.id, 'Skipped by user')
  return closed ? { success: true } : { error: serviceUnavailableMessage() }
}
