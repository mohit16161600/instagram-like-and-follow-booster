/**
 * Reads public follower and like counts through Meta's Business Discovery API, with the token of one
 * account: the site owner's. Members connect nothing. It only finds Business and Creator accounts.
 *
 * No imports, so `node --test` can run counts.test.mjs without a build.
 *
 * ponytail: Meta allows one token roughly 200 calls an hour and a task takes two to four, so about
 * 50 to 100 tasks an hour. Past that, checks answer 'unavailable' until the hour rolls over.
 */
const GRAPH_URL = 'https://graph.facebook.com/v25.0'
const TIMEOUT_MS = 8_000
/** Meta's error code for "no Business or Creator account with this username". */
const ACCOUNT_NOT_FOUND = 110
const POSTS_PER_PAGE = 50
const MAX_PAGES = 4

/** How far back a post may be. Each page is one API call. */
export const SEARCHABLE_POSTS = POSTS_PER_PAGE * MAX_PAGES

export type CountFailure = 'account_not_found' | 'post_not_found' | 'count_hidden' | 'unavailable'
export type CountReading = { ok: true; count: number } | { ok: false; reason: CountFailure }

type Account = {
  followers_count?: number
  media?: {
    data?: { permalink?: string; like_count?: number }[]
    paging?: { cursors?: { after?: string } }
  }
}

export function isInstagramApiConfigured() {
  return Boolean(process.env.INSTAGRAM_ACCESS_TOKEN && process.env.INSTAGRAM_ACCOUNT_ID)
}

async function discover(username: string, fields: string): Promise<Account | CountFailure> {
  const params = new URLSearchParams({
    fields: `business_discovery.username(${username}){${fields}}`,
    access_token: process.env.INSTAGRAM_ACCESS_TOKEN ?? '',
  })

  try {
    const response = await fetch(`${GRAPH_URL}/${process.env.INSTAGRAM_ACCOUNT_ID}?${params}`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    const json = (await response.json()) as {
      business_discovery?: Account
      error?: { code?: number; message?: string }
    }

    if (json.business_discovery) return json.business_discovery
    if (json.error?.code === ACCOUNT_NOT_FOUND) return 'account_not_found'
    console.error('[instagram/counts] Graph API error:', json.error?.code, json.error?.message)
  } catch (error) {
    console.error('[instagram/counts] Request failed:', String(error))
  }

  return 'unavailable'
}

export async function readFollowerCount(username: string): Promise<CountReading> {
  const account = await discover(username, 'followers_count')
  if (typeof account === 'string') return { ok: false, reason: account }

  return account.followers_count === undefined
    ? { ok: false, reason: 'count_hidden' }
    : { ok: true, count: account.followers_count }
}

/** Meta cannot look up someone else's post by its link, so this walks their latest posts. */
export async function readLikeCount(username: string, shortcode: string): Promise<CountReading> {
  let after = ''

  for (let page = 0; page < MAX_PAGES; page++) {
    const cursor = after ? `.after(${after})` : ''
    const account = await discover(username, `media.limit(${POSTS_PER_PAGE})${cursor}{permalink,like_count}`)
    if (typeof account === 'string') return { ok: false, reason: account }

    const post = account.media?.data?.find((item) => item.permalink?.split('/').includes(shortcode))
    if (post) {
      return post.like_count === undefined
        ? { ok: false, reason: 'count_hidden' }
        : { ok: true, count: post.like_count }
    }

    after = account.media?.paging?.cursors?.after ?? ''
    if (!after) break
  }

  return { ok: false, reason: 'post_not_found' }
}
