const INSTAGRAM_HOSTS = new Set(['instagram.com', 'www.instagram.com', 'm.instagram.com'])

/** /p/CODE, /reel/CODE, /reels/CODE or /tv/CODE, with or without the username in front. */
const POST_PATH = /^(?:\/[\w.]+)?\/(?:p|reels?|tv)\/([\w-]+)\/?$/

export function isValidInstagramUsername(value: string) {
  return /^[a-zA-Z0-9._]{1,30}$/.test(value)
}

/** The code that identifies a post or reel, or null when this is not a link to one. */
export function extractShortcode(link: string): string | null {
  try {
    const url = new URL(link.trim())
    if (!INSTAGRAM_HOSTS.has(url.hostname)) return null
    return POST_PATH.exec(url.pathname)?.[1] ?? null
  } catch {
    return null
  }
}
