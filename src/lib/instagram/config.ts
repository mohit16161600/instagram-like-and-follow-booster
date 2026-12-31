import { createHmac, randomBytes, timingSafeEqual } from 'crypto'

const GRAPH_API_VERSION = 'v25.0'

export function isInstagramApiConfigured() {
  return Boolean(process.env.META_APP_ID && process.env.META_APP_SECRET)
}

export function getGraphApiVersion() {
  return GRAPH_API_VERSION
}

export function getInstagramRedirectUri() {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
  return `${base.replace(/\/+$/, '')}/api/instagram/callback`
}

/** Signs OAuth state and like-verification sessions. Must never fall back to a public value. */
export function getSigningSecret() {
  const secret = process.env.VERIFICATION_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!secret) {
    throw new Error('VERIFICATION_SECRET or SUPABASE_SERVICE_ROLE_KEY must be set')
  }
  return secret
}

export function createOAuthState(userId: string) {
  const nonce = randomBytes(16).toString('hex')
  const payload = `${userId}:${nonce}`
  const sig = createHmac('sha256', getSigningSecret()).update(payload).digest('hex')
  return `${Buffer.from(payload).toString('base64url')}.${sig}`
}

export function parseOAuthState(state: string): { userId: string } | null {
  try {
    const [payloadB64, sig] = state.split('.')
    if (!payloadB64 || !sig) return null

    const payload = Buffer.from(payloadB64, 'base64url').toString('utf8')
    const expected = createHmac('sha256', getSigningSecret()).update(payload).digest('hex')

    const sigBuffer = Buffer.from(sig, 'hex')
    const expectedBuffer = Buffer.from(expected, 'hex')
    if (sigBuffer.length !== expectedBuffer.length || !timingSafeEqual(sigBuffer, expectedBuffer)) {
      return null
    }

    const [userId] = payload.split(':')
    if (!userId) return null
    return { userId }
  } catch {
    return null
  }
}

export function buildInstagramOAuthUrl(state: string) {
  const params = new URLSearchParams({
    client_id: process.env.META_APP_ID!,
    redirect_uri: getInstagramRedirectUri(),
    response_type: 'code',
    state,
    scope: [
      'instagram_basic',
      'instagram_manage_comments',
      'instagram_manage_insights',
      'pages_show_list',
      'pages_read_engagement',
      'business_management',
    ].join(','),
  })

  return `https://www.facebook.com/${GRAPH_API_VERSION}/dialog/oauth?${params.toString()}`
}

async function requestAccessToken(grant: Record<string, string>) {
  const params = new URLSearchParams({
    client_id: process.env.META_APP_ID!,
    client_secret: process.env.META_APP_SECRET!,
    ...grant,
  })

  const res = await fetch(`https://graph.facebook.com/${GRAPH_API_VERSION}/oauth/access_token?${params}`)
  const json = (await res.json()) as {
    access_token?: string
    expires_in?: number
    error?: { message: string }
  }

  if (!res.ok || !json.access_token) {
    throw new Error(json.error?.message ?? 'Failed to exchange Instagram authorization code.')
  }

  return { accessToken: json.access_token, expiresIn: json.expires_in }
}

export async function exchangeCodeForUserToken(code: string) {
  const shortLived = await requestAccessToken({ redirect_uri: getInstagramRedirectUri(), code })

  // The code only yields a token that lasts a few hours; swap it for the ~60 day one.
  const longLived = await requestAccessToken({
    grant_type: 'fb_exchange_token',
    fb_exchange_token: shortLived.accessToken,
  })

  return {
    accessToken: longLived.accessToken,
    expiresIn: longLived.expiresIn ?? 60 * 60 * 24 * 60,
  }
}

export type InstagramAccount = {
  igUserId: string
  username: string
  accessToken: string
  tokenExpiresAt: Date
}

/** Resolves the user's Instagram Business/Creator account linked to their Facebook Page. */
export async function fetchInstagramBusinessAccount(userAccessToken: string, expiresIn: number) {
  const accountsRes = await fetch(
    `https://graph.facebook.com/${GRAPH_API_VERSION}/me/accounts?fields=instagram_business_account{id,username}&access_token=${encodeURIComponent(userAccessToken)}`,
  )
  const accountsJson = (await accountsRes.json()) as {
    data?: Array<{ instagram_business_account?: { id: string; username: string } }>
    error?: { message: string }
  }

  if (!accountsRes.ok) {
    throw new Error(accountsJson.error?.message ?? 'Could not read Facebook Pages for this account.')
  }

  const igAccount = accountsJson.data?.find((page) => page.instagram_business_account)?.instagram_business_account

  if (!igAccount?.id || !igAccount.username) {
    throw new Error(
      'No Instagram Business or Creator account found. Switch to a Business/Creator profile in Instagram and link it to a Facebook Page, then try again.',
    )
  }

  return {
    igUserId: igAccount.id,
    username: igAccount.username,
    accessToken: userAccessToken,
    tokenExpiresAt: new Date(Date.now() + expiresIn * 1000),
  } satisfies InstagramAccount
}

export function generateVerificationCode() {
  return `IX-${randomBytes(3).toString('hex').toUpperCase()}`
}
