import { INSTAGRAM_FETCH_TIMEOUT_MS } from '@/lib/constants/app'

export const INSTAGRAM_HOSTS = new Set(['instagram.com', 'www.instagram.com'])

const RESERVED_PROFILE_SEGMENTS = new Set([
  'accounts',
  'explore',
  'p',
  'reel',
  'reels',
  'stories',
  'tv',
])

const LIKE_CONTENT_PREFIXES = new Set(['p', 'reel', 'reels', 'tv'])

function getPathSegments(pathname: string) {
  return pathname.replace(/\/+$/, '').split('/').filter(Boolean)
}

export function isValidInstagramUsername(value: string) {
  return /^[a-zA-Z0-9._]{1,30}$/.test(value)
}

export function normalizeUsername(value: string) {
  return value.trim().replace(/^@+/, '').replace(/\/+$/, '').toLowerCase()
}

/** Extract profile username from an Instagram profile URL path. */
export function extractProfileUsername(pathname: string): string | null {
  const segments = getPathSegments(pathname)
  if (segments.length !== 1) return null

  const username = segments[0]
  if (RESERVED_PROFILE_SEGMENTS.has(username.toLowerCase())) return null
  if (!isValidInstagramUsername(username)) return null

  return username.toLowerCase()
}

/** Canonical post path for like verification, e.g. /p/abc123 or /reel/xyz */
export function extractPostPath(pathname: string): string | null {
  const segments = getPathSegments(pathname)
  if (segments.length < 2) return null

  const prefix = segments[0].toLowerCase()
  const shortcode = segments[1]?.toLowerCase()
  if (!shortcode || !LIKE_CONTENT_PREFIXES.has(prefix)) return null

  // Normalize reels/reel to same canonical prefix for comparison
  const canonicalPrefix = prefix === 'reels' ? 'reel' : prefix
  return `/${canonicalPrefix}/${shortcode}`
}

export function normalizeInstagramUrl(value: string) {
  const parsed = new URL(value.trim())
  if (!INSTAGRAM_HOSTS.has(parsed.hostname.toLowerCase())) {
    throw new Error('Task link must be an Instagram URL.')
  }

  return {
    origin: `https://${parsed.hostname.toLowerCase()}`,
    pathname: parsed.pathname.replace(/\/+$/, '').toLowerCase(),
  }
}

async function checkInstagramUrlReachability(url: string, taskType: string) {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), INSTAGRAM_FETCH_TIMEOUT_MS)

  try {
    const response = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      headers: {
        'user-agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/135.0.0.0 Safari/537.36',
        'accept-language': 'en-US,en;q=0.9',
      },
      cache: 'no-store',
      signal: controller.signal,
    })

    if (!response.ok) {
      return taskType === 'like'
        ? 'This Instagram post or reel link could not be opened. Use a public, active post URL.'
        : 'This Instagram profile link could not be opened. Use a real public profile URL.'
    }

    const finalUrl = new URL(response.url)
    if (!INSTAGRAM_HOSTS.has(finalUrl.hostname.toLowerCase())) {
      return 'Instagram redirected this link somewhere unexpected. Please use the original Instagram URL.'
    }

    const html = (await response.text()).toLowerCase()
    const unavailableMarkers = [
      "sorry, this page isn't available",
      'the link you followed may be broken',
      'page not found',
    ]

    if (unavailableMarkers.some((marker) => html.includes(marker))) {
      return taskType === 'like'
        ? 'This Instagram post or reel does not appear to be publicly available.'
        : 'This Instagram profile does not appear to be publicly available.'
    }
  } catch {
    return null
  } finally {
    clearTimeout(timeoutId)
  }

  return null
}

/** Validates URL shape and optionally checks reachability for task creation. */
export async function validateTaskTarget(taskType: string, parsedUrl: URL) {
  if (!INSTAGRAM_HOSTS.has(parsedUrl.hostname.toLowerCase())) {
    return 'Task link must be an Instagram URL.'
  }

  if (taskType === 'follow') {
    const username = extractProfileUsername(parsedUrl.pathname)
    if (!username) {
      return 'Follow tasks must use a direct Instagram profile link like https://www.instagram.com/username/'
    }
  }

  if (taskType === 'like') {
    const postPath = extractPostPath(parsedUrl.pathname)
    if (!postPath) {
      return 'Like tasks must use a direct Instagram post or reel link.'
    }
  }

  return checkInstagramUrlReachability(parsedUrl.toString(), taskType)
}

export type VerificationResult = {
  ok: boolean
  error: string | null
  normalizedInput: string | null
}

/**
 * Strict verification that the user submitted proof matching the task target.
 * Follow: must type exact @username of the profile (manual entry required).
 * Like: must paste the exact post/reel URL path (manual entry required).
 */
export function validateTaskVerification(
  taskType: string,
  taskLink: string,
  verificationInput: string,
): VerificationResult {
  const trimmed = verificationInput.trim()

  if (!trimmed) {
    return { ok: false, error: 'Enter your verification proof before claiming points.', normalizedInput: null }
  }

  // Reject copy-paste of only whitespace or trivially short values
  if (trimmed.length < 2) {
    return { ok: false, error: 'Verification proof is too short. Enter the full username or post link.', normalizedInput: null }
  }

  try {
    const normalizedTask = normalizeInstagramUrl(taskLink)

    if (taskType === 'follow') {
      const expectedUsername = extractProfileUsername(normalizedTask.pathname)
      if (!expectedUsername) {
        return { ok: false, error: 'This task has an invalid profile link.', normalizedInput: null }
      }

      const submittedUsername = normalizeUsername(trimmed)

      if (!isValidInstagramUsername(submittedUsername)) {
        return {
          ok: false,
          error: 'Enter a valid Instagram username (letters, numbers, dots, underscores only).',
          normalizedInput: null,
        }
      }

      if (submittedUsername !== expectedUsername) {
        return {
          ok: false,
          error: `You must follow @${expectedUsername} on Instagram, then type @${expectedUsername} exactly here to verify.`,
          normalizedInput: null,
        }
      }

      return { ok: true, error: null, normalizedInput: `@${submittedUsername}` }
    }

    // Like task — user must paste the post URL (not just the shortcode alone)
    let submittedPath: string | null = null

    if (/^https?:\/\//i.test(trimmed)) {
      const submittedUrl = normalizeInstagramUrl(trimmed)
      submittedPath = extractPostPath(submittedUrl.pathname)
    } else {
      return {
        ok: false,
        error: 'Paste the full Instagram post or reel URL from your browser address bar after liking.',
        normalizedInput: null,
      }
    }

    const expectedPath = extractPostPath(normalizedTask.pathname)

    if (!expectedPath || !submittedPath) {
      return {
        ok: false,
        error: 'Paste a valid Instagram post or reel link (e.g. https://www.instagram.com/p/...).',
        normalizedInput: null,
      }
    }

    if (submittedPath !== expectedPath) {
      return {
        ok: false,
        error: 'The link you pasted does not match this task. Copy the URL from the exact post you liked.',
        normalizedInput: null,
      }
    }

    return { ok: true, error: null, normalizedInput: trimmed }
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : 'Verification failed. Please try again.',
      normalizedInput: null,
    }
  }
}
