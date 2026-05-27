'use server'

import { reportProjectIssueWithUserContext } from '@/lib/alerts/report'
import { createClient } from '@/lib/supabase/server'
import {
  instagramUnavailableMessage,
  serviceUnavailableMessage,
} from '@/lib/errors/user-messages'
import { revalidatePath } from 'next/cache'
import {
  CACHE_PATHS,
  POINTS,
  TASK_QUEUE_BATCH_SIZE,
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
} from '@/lib/instagram/verify'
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

async function getCurrentQueueTaskId(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
) {
  const { data: candidateTasks, error: tasksError } = await supabase
    .from('tasks')
    .select('id')
    .eq('status', 'active')
    .neq('user_id', userId)
    .order('created_at', { ascending: true })
    .limit(TASK_QUEUE_BATCH_SIZE)

  if (tasksError || !candidateTasks?.length) {
    return null
  }

  const candidateIds = candidateTasks.map((t) => t.id)

  const { data: existingActions, error: actionsError } = await supabase
    .from('actions')
    .select('task_id')
    .in('task_id', candidateIds)
    .eq('completed_by_user', userId)

  if (actionsError) {
    console.error('[tasks/queue] Failed to fetch user actions:', actionsError)
    return null
  }

  const attemptedTaskIds = new Set((existingActions ?? []).map((a) => a.task_id))
  return candidateTasks.find((t) => !attemptedTaskIds.has(t.id))?.id ?? null
}

function revalidateTaskPaths() {
  revalidatePath(CACHE_PATHS.DASHBOARD)
  revalidatePath(CACHE_PATHS.TASKS_FEED)
  revalidatePath(CACHE_PATHS.CREATE_TASK)
}

async function rejectAttempt(
  supabase: Awaited<ReturnType<typeof createClient>>,
  taskId: string,
  userId: string,
  message: string,
  verificationInput = '',
) {
  await supabase.from('actions').upsert(
    {
      task_id: taskId,
      completed_by_user: userId,
      points_earned: 0,
      status: 'rejected',
      verification_input: verificationInput.slice(0, VERIFICATION_INPUT_MAX_LENGTH),
      review_notes: message,
    },
    { onConflict: 'task_id,completed_by_user' },
  )
  revalidatePath(CACHE_PATHS.TASKS_FEED)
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

  let { data: userData } = await supabase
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

    const { data: insertedUser, error: userInsertError } = await supabase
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

  const { data: deductedRow, error: deductError } = await supabase
    .from('users')
    .update({ points: userData.points - pointsCost })
    .eq('id', user.id)
    .eq('points', userData.points)
    .select('points')
    .maybeSingle()

  if (deductError || !deductedRow) {
    reportProjectIssueWithUserContext({
      category: 'tasks',
      action: 'createTask/deduct-points',
      detail: deductError?.message ?? 'Optimistic lock failed while deducting points.',
      userMessage: serviceUnavailableMessage(),
    })
    return { error: serviceUnavailableMessage() }
  }

  const { error: taskError } = await supabase.from('tasks').insert({
    user_id: user.id,
    task_type: taskType,
    instagram_link: parsedUrl.toString(),
    instagram_media_id: instagramMediaId,
    points_cost: pointsCost,
    status: 'active',
  })

  if (taskError) {
    await supabase
      .from('users')
      .update({ points: deductedRow.points + pointsCost })
      .eq('id', user.id)
    reportProjectIssueWithUserContext({
      category: 'tasks',
      action: 'createTask/insert',
      detail: taskError.message,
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

  const { data: profile } = await supabase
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

  const currentQueueTaskId = await getCurrentQueueTaskId(supabase, user.id)
  if (!currentQueueTaskId || currentQueueTaskId !== taskId) {
    revalidatePath(CACHE_PATHS.TASKS_FEED)
    return { unavailable: true }
  }

  const { data: task, error } = await supabase
    .from('tasks')
    .select('id, status, points_cost, task_type, instagram_link, instagram_media_id, user_id')
    .eq('id', taskId)
    .single()

  if (error || !task || task.status !== 'active' || task.points_cost <= 0) {
    revalidatePath(CACHE_PATHS.TASKS_FEED)
    return { unavailable: true }
  }

  const { data: owner } = await supabase
    .from('users')
    .select('instagram_ig_user_id, instagram_access_token, instagram_username')
    .eq('id', task.user_id)
    .single()

  if (!isInstagramConnected(owner)) {
    return { error: 'Task creator has not connected Instagram. This task cannot be verified yet.' }
  }

  if (task.task_type === 'like') {
    if (!task.instagram_media_id) {
      return { error: 'This like task is missing media metadata and cannot be verified.' }
    }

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

  const { data: completer } = await supabase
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

  const currentQueueTaskId = await getCurrentQueueTaskId(supabase, user.id)
  if (currentQueueTaskId && currentQueueTaskId !== taskId) {
    return { error: 'Complete the current task in the queue first.' }
  }

  const { data: task, error: taskError } = await supabase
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

  const { data: existingAction } = await supabase
    .from('actions')
    .select('id, status')
    .eq('task_id', taskId)
    .eq('completed_by_user', user.id)
    .maybeSingle()

  if (existingAction) {
    return { error: 'You have already attempted this task.' }
  }

  const { data: owner } = await supabase
    .from('users')
    .select('instagram_ig_user_id, instagram_access_token, instagram_username')
    .eq('id', task.user_id)
    .single()

  if (!isInstagramConnected(owner)) {
    return { error: 'Task creator Instagram is disconnected. Try another task.' }
  }

  let verificationProof = ''
  let verificationError: string | null = null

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
      verificationError = result.error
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
      verificationError = result.error
    } else {
      verificationProof = `like:${task.instagram_media_id}:code:${session.code}`
    }
  } else {
    return { error: 'Unknown task type.' }
  }

  if (verificationError) {
    await rejectAttempt(supabase, taskId, user.id, verificationError, verificationProof)
    return { error: verificationError }
  }

  const reward = Math.min(getTaskReward(task.task_type), task.points_cost)
  if (reward <= 0) {
    revalidatePath(CACHE_PATHS.TASKS_FEED)
    return { unavailable: true, error: 'This task has already been completed.' }
  }

  const { error: actionError } = await supabase.from('actions').upsert(
    {
      task_id: taskId,
      completed_by_user: user.id,
      points_earned: reward,
      status: 'approved',
      verification_input: verificationProof.slice(0, VERIFICATION_INPUT_MAX_LENGTH),
      review_notes: 'Verified via Instagram Graph API',
    },
    { onConflict: 'task_id,completed_by_user' },
  )

  if (actionError) {
    return { error: 'Failed to record action.' }
  }

  const { data: userData } = await supabase.from('users').select('points').eq('id', user.id).single()
  const currentPoints = userData?.points ?? 0

  const { error: userUpdateError } = await supabase
    .from('users')
    .update({ points: currentPoints + reward })
    .eq('id', user.id)

  if (userUpdateError) {
    return { error: 'Task was verified, but points could not be added.' }
  }

  const remainingPoints = Math.max(task.points_cost - reward, 0)

  const { error: taskUpdateError } = await supabase
    .from('tasks')
    .update({
      points_cost: remainingPoints,
      status: remainingPoints === 0 ? 'completed' : 'active',
    })
    .eq('id', taskId)

  if (taskUpdateError) {
    return { error: 'Task was verified, but the task balance could not be updated.' }
  }

  revalidateTaskPaths()
  return { success: true, reward }
}
