'use server'

import { setTimeout as pause } from 'node:timers/promises'
import { revalidatePath } from 'next/cache'
import { reportProjectIssueWithUserContext } from '@/lib/alerts/report'
import { CACHE_PATHS, POINTS, TASK_TYPES, type TaskType } from '@/lib/constants/app'
import { instagramUnavailableMessage, serviceUnavailableMessage } from '@/lib/errors/user-messages'
import {
  isInstagramApiConfigured,
  readFollowerCount,
  readLikeCount,
  SEARCHABLE_POSTS,
  type CountFailure,
} from '@/lib/instagram/counts'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { fetchNextTask, type TaskResult } from '@/lib/tasks/queue'
import { extractShortcode } from '@/lib/validation/instagram'

/** Instagram can take a few seconds to show a new like, so a count that has not moved is read again. */
const COUNT_READS = 3
const COUNT_PAUSE_MS = 3_000

const TASK_TAKEN = 'Another member just took that task. It may come back to you later.'
const TASK_GONE = 'That task is not available any more.'
const TASK_UNCOUNTABLE = 'That task cannot be checked, so we removed it from your queue.'

function revalidateTaskPaths() {
  revalidatePath(CACHE_PATHS.DASHBOARD)
  revalidatePath(CACHE_PATHS.TASKS_FEED)
  revalidatePath(CACHE_PATHS.CREATE_TASK)
}

/** The task left the queue: refreshing the feed puts the next one in its place. */
function nextTask(error: string): TaskResult {
  revalidatePath(CACHE_PATHS.TASKS_FEED)
  return { error }
}

function serviceFailure(action: string, detail: string, metadata?: Record<string, string>): TaskResult {
  reportProjectIssueWithUserContext({
    category: 'tasks',
    action,
    detail,
    userMessage: serviceUnavailableMessage(),
    metadata,
  })
  return { error: serviceUnavailableMessage() }
}

/** The signed-in member who may create and do tasks, or the reason they may not. */
async function requireMember() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { data: profile } = await supabase
    .from('users')
    .select('points, banned, instagram_username')
    .eq('id', user.id)
    .single()

  if (profile?.banned) return { error: 'Your account is restricted. Please contact support.' }
  if (!profile?.instagram_username) return { error: 'Add your Instagram username to your profile first.' }

  if (!isInstagramApiConfigured()) {
    reportProjectIssueWithUserContext({
      severity: 'warning',
      category: 'tasks',
      action: 'instagram-not-configured',
      userMessage: instagramUnavailableMessage(),
      detail: 'INSTAGRAM_ACCESS_TOKEN or INSTAGRAM_ACCOUNT_ID is not set, so no task can be created or checked.',
    })
    return { error: instagramUnavailableMessage() }
  }

  return { supabase, userId: user.id, points: Number(profile.points), username: String(profile.instagram_username) }
}

/** Followers of the linked profile, or likes of the linked post. */
function readTaskCount(taskType: string, link: string, ownerUsername: string) {
  return taskType === 'follow'
    ? readFollowerCount(new URL(link).pathname.split('/')[1])
    : readLikeCount(ownerUsername, extractShortcode(link) ?? '')
}

/** Lets the next member in. If this fails, the claim still ends after five minutes. */
async function releaseClaim(userId: string) {
  const { error } = await createServiceClient().from('task_claims').delete().eq('user_id', userId)
  if (error) console.error('[tasks/releaseClaim]', error.message)
}

/** Closes this task for one user without paying. Never overwrites an existing attempt. */
async function closeTaskForUser(taskId: string, userId: string, note: string): Promise<TaskResult> {
  const { error } = await createServiceClient()
    .from('actions')
    .upsert(
      { task_id: taskId, completed_by_user: userId, points_earned: 0, status: 'rejected', review_notes: note },
      { onConflict: 'task_id,completed_by_user', ignoreDuplicates: true },
    )

  if (error) return serviceFailure('closeTaskForUser', error.message, { taskId })

  await releaseClaim(userId)
  revalidatePath(CACHE_PATHS.TASKS_FEED)
  return { success: true }
}

/** Meta did not answer: usually the hourly limit or an expired token, so the operator hears about it. */
function instagramFailure(error: string): TaskResult {
  reportProjectIssueWithUserContext({
    category: 'instagram',
    action: 'read-count',
    detail: 'Meta did not return a count. The server log has the reason; code 190 means INSTAGRAM_ACCESS_TOKEN expired.',
    userMessage: error,
  })
  return { error }
}

/** The count could not be read while doing a task. Only a broken target removes the task. */
async function handleUnreadable(reason: CountFailure, taskId: string, userId: string): Promise<TaskResult> {
  if (reason === 'unavailable') {
    return instagramFailure('Instagram could not be checked right now. Try again in a minute, or skip this task.')
  }

  // ponytail: closed per member, so each one meets a deleted post once. Pause it for all if that gets common.
  const closed = await closeTaskForUser(taskId, userId, `Could not be checked: ${reason}`)
  return closed.error ? closed : { error: TASK_UNCOUNTABLE }
}

function createFailure(reason: CountFailure, username: string): TaskResult {
  switch (reason) {
    case 'account_not_found':
      return {
        error: `Instagram shows no Business or Creator account named @${username}. Check the username in your profile, or switch your account to Creator. It is free.`,
      }
    case 'post_not_found':
      return {
        error: `This post was not found in the latest ${SEARCHABLE_POSTS} posts of @${username}. Use a link to your own post or reel.`,
      }
    case 'count_hidden':
      return { error: 'The count on this is hidden. Turn it on in Instagram, then try again.' }
    case 'unavailable':
      return instagramFailure(instagramUnavailableMessage())
  }
}

export async function createTask(formData: FormData): Promise<TaskResult> {
  const member = await requireMember()
  if ('error' in member) return { error: member.error }

  const taskType = String(formData.get('task_type') ?? '')
  if (!TASK_TYPES.includes(taskType as TaskType)) return { error: 'Please select a valid task type.' }

  if (member.points < POINTS.TASK_CREATE_COST) {
    return { error: `You need ${POINTS.TASK_CREATE_COST} points to create a task.` }
  }

  // One spelling per target, because a claim and the queue compare links as text.
  let link = `https://www.instagram.com/${member.username.toLowerCase()}/`
  if (taskType === 'like') {
    const shortcode = extractShortcode(String(formData.get('instagram_link') ?? ''))
    if (!shortcode) return { error: 'Use a direct link to your post or reel, like https://www.instagram.com/p/...' }
    link = `https://www.instagram.com/p/${shortcode}/`
  }

  const reading = await readTaskCount(taskType, link, member.username)
  if (!reading.ok) return createFailure(reading.reason, member.username)

  // Charges the points and inserts the task in one transaction (migration 004).
  const { data: newTaskId, error } = await createServiceClient().rpc('create_task', {
    p_user_id: member.userId,
    p_task_type: taskType,
    p_instagram_link: link,
    p_media_id: null,
    p_cost: POINTS.TASK_CREATE_COST,
  })

  if (error || !newTaskId) {
    return serviceFailure(
      'createTask',
      error?.message ?? 'Points or ban status changed while creating the task.',
      { taskType, link },
    )
  }

  revalidateTaskPaths()
  return { success: true }
}

/** Claims the target for five minutes and notes its count before the member acts. */
export async function beginTaskVerification(taskId: string): Promise<TaskResult> {
  const member = await requireMember()
  if ('error' in member) return { error: member.error }

  const { data: task, error: queueError } = await fetchNextTask(member.supabase)
  if (queueError) return serviceFailure('beginTaskVerification/queue', queueError.message, { taskId })
  if (task?.id !== taskId) return nextTask(TASK_TAKEN)

  const admin = createServiceClient()
  const { data: claim, error: claimError } = await admin
    .rpc('claim_task', { p_task_id: taskId, p_user_id: member.userId })
    .maybeSingle<{ baseline: number | null }>()

  if (claimError) return serviceFailure('beginTaskVerification/claim', claimError.message, { taskId })
  if (!claim) return nextTask(TASK_TAKEN)

  if (claim.baseline === null) {
    const reading = await readTaskCount(task.task_type, task.instagram_link, task.instagram_username)
    if (!reading.ok) return handleUnreadable(reading.reason, taskId, member.userId)

    const { error } = await admin
      .from('task_claims')
      .update({ baseline: reading.count })
      .eq('user_id', member.userId)
      .eq('task_id', taskId)
    if (error) return serviceFailure('beginTaskVerification/baseline', error.message, { taskId })
  }

  return { success: true }
}

/** Pays when the count went up since the member started; otherwise closes the task for them. */
export async function verifyTaskCompletion(taskId: string): Promise<TaskResult> {
  const member = await requireMember()
  if ('error' in member) return { error: member.error }

  const admin = createServiceClient()
  const [{ data: task, error: queueError }, { data: claim, error: claimError }] = await Promise.all([
    fetchNextTask(member.supabase),
    admin
      .from('task_claims')
      .select('baseline')
      .eq('user_id', member.userId)
      .eq('task_id', taskId)
      .gt('expires_at', new Date().toISOString())
      .maybeSingle<{ baseline: number | null }>(),
  ])

  const loadError = queueError ?? claimError
  if (loadError) return serviceFailure('verifyTaskCompletion/load', loadError.message, { taskId })
  if (!claim || claim.baseline === null) {
    return { restart: true, error: 'Your 5 minutes ran out. Press Start to try this task again.' }
  }
  if (task?.id !== taskId) return nextTask(TASK_GONE)

  const readCount = () => readTaskCount(task.task_type, task.instagram_link, task.instagram_username)
  let reading = await readCount()
  for (let reads = 1; reads < COUNT_READS && reading.ok && reading.count <= claim.baseline; reads++) {
    await pause(COUNT_PAUSE_MS)
    reading = await readCount()
  }

  if (!reading.ok) return handleUnreadable(reading.reason, taskId, member.userId)

  const isFollow = task.task_type === 'follow'
  const change = `${isFollow ? 'Followers' : 'Likes'} before: ${claim.baseline}, after: ${reading.count}`

  if (reading.count <= claim.baseline) {
    const closed = await closeTaskForUser(taskId, member.userId, change)
    if (closed.error) return closed
    return {
      error: isFollow
        ? 'Not confirmed. The follower count did not go up. Please follow properly to earn points.'
        : 'Not confirmed. The like count did not go up. Please like the post properly to earn points.',
    }
  }

  // Records the action, pays the user and reduces the budget in one transaction (migration 004).
  const { data: reward, error: completeError } = await admin.rpc('complete_task', {
    p_task_id: taskId,
    p_user_id: member.userId,
    p_reward: isFollow ? POINTS.REWARD_FOLLOW : POINTS.REWARD_LIKE,
    p_proof: change,
  })
  if (completeError) return serviceFailure('verifyTaskCompletion/complete', completeError.message, { taskId })

  await releaseClaim(member.userId)
  if (!reward) return nextTask(TASK_GONE)

  revalidateTaskPaths()
  return { success: true, reward: Number(reward) }
}

/** Moves the user past the current task, e.g. when they already follow the profile. No points. */
export async function skipTask(taskId: string): Promise<TaskResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: 'Not authenticated' }

  const { data: task } = await fetchNextTask(supabase)
  if (task?.id !== taskId) {
    revalidatePath(CACHE_PATHS.TASKS_FEED)
    return { success: true }
  }

  return closeTaskForUser(taskId, user.id, 'Skipped by user')
}
