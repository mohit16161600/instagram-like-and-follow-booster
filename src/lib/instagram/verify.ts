import { getGraphApiVersion } from '@/lib/instagram/config'
import { extractPostPath, extractProfileUsername } from '@/lib/validation/instagram'

type GraphError = { message?: string; code?: number }

/**
 * not_done      — Meta answered and the action is not there (the only case that locks the task)
 * token_expired — the task owner must reconnect Instagram
 * unavailable   — Meta or the network failed; nobody's fault
 */
type FailureReason = 'not_done' | 'token_expired' | 'unavailable'
export type VerificationResult = { verified: true } | { verified: false; reason: FailureReason; error: string }

const TOKEN_ERROR_CODE = 190

function describeFailure(reason: Exclude<FailureReason, 'not_done'>): VerificationResult {
  return {
    verified: false,
    reason,
    error:
      reason === 'token_expired'
        ? 'The task owner must reconnect Instagram, so this task was removed from the queue.'
        : 'Instagram could not be checked right now. Try again in a few minutes, or skip this task.',
  }
}

async function fetchGraph<T>(url: string): Promise<T & { error?: GraphError }> {
  try {
    const res = await fetch(url, { cache: 'no-store' })
    return (await res.json()) as T & { error?: GraphError }
  } catch (error) {
    return { error: { message: String(error) } } as T & { error?: GraphError }
  }
}

function failureFromGraphError(error: GraphError): 'token_expired' | 'unavailable' {
  console.error('[instagram/verify] Graph API error:', error.code, error.message)
  return error.code === TOKEN_ERROR_CODE ? 'token_expired' : 'unavailable'
}

/** Paginate Instagram Graph API cursor endpoints. */
async function paginate<T>(
  initialPath: string,
  accessToken: string,
  onPage: (items: T[]) => boolean,
): Promise<{ ok: true } | { ok: false; reason: FailureReason }> {
  let nextUrl: string | null =
    `https://graph.facebook.com/${getGraphApiVersion()}/${initialPath}${initialPath.includes('?') ? '&' : '?'}access_token=${encodeURIComponent(accessToken)}`

  while (nextUrl) {
    const json: { data?: T[]; paging?: { next?: string }; error?: GraphError } = await fetchGraph(nextUrl)

    if (json.error) {
      return { ok: false, reason: failureFromGraphError(json.error) }
    }

    if (onPage(json.data ?? [])) {
      return { ok: true }
    }

    nextUrl = json.paging?.next ?? null
  }

  return { ok: false, reason: 'not_done' }
}

/**
 * REAL follow verification: checks task owner's Instagram followers list via Graph API.
 * Confirms the completing user's IG account actually follows the target account.
 */
export async function verifyFollowViaInstagramApi(params: {
  ownerAccessToken: string
  ownerIgUserId: string
  completerIgUserId: string
  completerUsername: string
  expectedTargetUsername: string
}): Promise<VerificationResult> {
  const expected = params.expectedTargetUsername.toLowerCase()
  const completerUsername = params.completerUsername.toLowerCase()

  const ownerProfile = await fetchGraph<{ username?: string }>(
    `https://graph.facebook.com/${getGraphApiVersion()}/${params.ownerIgUserId}?fields=username&access_token=${encodeURIComponent(params.ownerAccessToken)}`,
  )

  if (ownerProfile.error) {
    return describeFailure(failureFromGraphError(ownerProfile.error))
  }

  if ((ownerProfile.username ?? '').toLowerCase() !== expected) {
    return {
      verified: false,
      reason: 'unavailable',
      error: 'The task owner changed their Instagram account, so this task cannot be verified. Please skip it.',
    }
  }

  const result = await paginate<{ id: string; username?: string }>(
    `${params.ownerIgUserId}/followers?fields=id,username&limit=100`,
    params.ownerAccessToken,
    (followers) =>
      followers.some(
        (follower) =>
          follower.id === params.completerIgUserId ||
          (follower.username ?? '').toLowerCase() === completerUsername,
      ),
  )

  if (result.ok) {
    return { verified: true }
  }

  if (result.reason !== 'not_done') {
    return describeFailure(result.reason)
  }

  return {
    verified: false,
    reason: 'not_done',
    error: 'Your Instagram account was not found in the followers list, so this task is now locked for you.',
  }
}

/**
 * REAL like verification: user must comment a unique code on the post.
 * Instagram Graph API does not expose individual likers — comment proof is the reliable method.
 */
export async function verifyLikeViaCommentApi(params: {
  ownerAccessToken: string
  mediaId: string
  completerUsername: string
  verificationCode: string
}): Promise<VerificationResult> {
  const code = params.verificationCode.toUpperCase()
  const username = params.completerUsername.toLowerCase()

  const result = await paginate<{ username?: string; text?: string; from?: { username?: string } }>(
    `${params.mediaId}/comments?fields=username,text,from&limit=100`,
    params.ownerAccessToken,
    (comments) =>
      comments.some((comment) => {
        const author = (comment.from?.username ?? comment.username ?? '').toLowerCase()
        const text = (comment.text ?? '').toUpperCase()
        return author === username && text.includes(code)
      }),
  )

  if (result.ok) {
    return { verified: true }
  }

  if (result.reason !== 'not_done') {
    return describeFailure(result.reason)
  }

  return {
    verified: false,
    reason: 'not_done',
    error: `No comment with the code ${code} from @${params.completerUsername} was found, so this task is now locked for you.`,
  }
}

/** Find Graph media ID for a post URL owned by the connected Instagram account. */
export async function findMediaIdForPostUrl(
  accessToken: string,
  igUserId: string,
  postUrl: string,
): Promise<string | null> {
  let expectedPath: string | null = null
  try {
    expectedPath = extractPostPath(new URL(postUrl).pathname)
  } catch {
    return null
  }

  if (!expectedPath) return null

  let found: string | null = null

  await paginate<{ id: string; permalink?: string }>(
    `${igUserId}/media?fields=id,permalink&limit=50`,
    accessToken,
    (mediaItems) => {
      for (const media of mediaItems) {
        if (!media.permalink) continue
        try {
          const mediaPath = extractPostPath(new URL(media.permalink).pathname)
          if (mediaPath === expectedPath) {
            found = media.id
            return true
          }
        } catch {
          continue
        }
      }
      return false
    },
  )

  return found
}

export function getExpectedFollowUsername(instagramLink: string): string | null {
  try {
    return extractProfileUsername(new URL(instagramLink).pathname)
  } catch {
    return null
  }
}
