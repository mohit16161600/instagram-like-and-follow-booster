import { getGraphApiVersion } from '@/lib/instagram/config'
import { extractPostPath, extractProfileUsername } from '@/lib/validation/instagram'

type GraphError = { message?: string; code?: number }

async function graphGet<T>(path: string, accessToken: string): Promise<T & { error?: GraphError }> {
  const separator = path.includes('?') ? '&' : '?'
  const res = await fetch(
    `https://graph.facebook.com/${getGraphApiVersion()}/${path}${separator}access_token=${encodeURIComponent(accessToken)}`,
    { cache: 'no-store' },
  )
  return res.json() as Promise<T & { error?: GraphError }>
}

/** Paginate Instagram Graph API cursor endpoints. */
async function paginate<T>(
  initialPath: string,
  accessToken: string,
  onPage: (items: T[]) => boolean,
): Promise<{ ok: true } | { ok: false; error: string }> {
  let nextUrl: string | null =
    `https://graph.facebook.com/${getGraphApiVersion()}/${initialPath}${initialPath.includes('?') ? '&' : '?'}access_token=${encodeURIComponent(accessToken)}`

  while (nextUrl) {
    const res = await fetch(nextUrl, { cache: 'no-store' })
    const json = (await res.json()) as {
      data?: T[]
      paging?: { next?: string }
      error?: GraphError
    }

    if (json.error?.message) {
      return { ok: false, error: json.error.message }
    }

    if (onPage(json.data ?? [])) {
      return { ok: true }
    }

    nextUrl = json.paging?.next ?? null
  }

  return { ok: false, error: 'Not found' }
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
}): Promise<{ verified: true } | { verified: false; error: string }> {
  const expected = params.expectedTargetUsername.toLowerCase()
  const completerUsername = params.completerUsername.toLowerCase()

  const ownerProfile = await graphGet<{ username?: string; error?: GraphError }>(
    `${params.ownerIgUserId}?fields=username`,
    params.ownerAccessToken,
  )

  if (ownerProfile.error?.message) {
    return {
      verified: false,
      error: 'Task owner Instagram connection expired. They must reconnect Instagram in Profile.',
    }
  }

  if ((ownerProfile.username ?? '').toLowerCase() !== expected) {
    return {
      verified: false,
      error: 'This follow task target does not match the creator connected Instagram account.',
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

  return {
    verified: false,
    error:
      'Your Instagram account was not found in the followers list. Follow the profile using your connected Instagram account, then verify again.',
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
}): Promise<{ verified: true } | { verified: false; error: string }> {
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

  return {
    verified: false,
    error: `Comment the code ${code} on the post from your connected Instagram account (@${params.completerUsername}), then verify again.`,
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
