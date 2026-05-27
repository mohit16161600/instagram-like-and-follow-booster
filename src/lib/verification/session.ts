import { createHmac, timingSafeEqual } from 'crypto'
import { generateVerificationCode } from '@/lib/instagram/config'

function getSigningSecret() {
  return (
    process.env.VERIFICATION_SECRET ??
    process.env.SUPABASE_SERVICE_ROLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    'dev-insecure-session-secret'
  )
}

/** Signed session for a like-task comment verification code (no timers). */
export function createLikeVerificationSession(taskId: string, userId: string) {
  const code = generateVerificationCode()
  const payload = `${taskId}:${userId}:${code}`
  const signature = createHmac('sha256', getSigningSecret()).update(payload).digest('hex')
  return { code, sessionToken: `${Buffer.from(payload).toString('base64url')}.${signature}` }
}

export function parseLikeVerificationSession(
  taskId: string,
  userId: string,
  sessionToken: string,
): { valid: true; code: string } | { valid: false; error: string } {
  if (!sessionToken.includes('.')) {
    return { valid: false, error: 'Verification session missing. Refresh and try again.' }
  }

  const [payloadB64, signature] = sessionToken.split('.')
  const payload = Buffer.from(payloadB64, 'base64url').toString('utf8')
  const expected = createHmac('sha256', getSigningSecret()).update(payload).digest('hex')

  try {
    const sigBuffer = Buffer.from(signature, 'hex')
    const expectedBuffer = Buffer.from(expected, 'hex')
    if (sigBuffer.length !== expectedBuffer.length || !timingSafeEqual(sigBuffer, expectedBuffer)) {
      return { valid: false, error: 'Invalid verification session.' }
    }
  } catch {
    return { valid: false, error: 'Invalid verification session.' }
  }

  const [sessionTaskId, sessionUserId, code] = payload.split(':')
  if (sessionTaskId !== taskId || sessionUserId !== userId || !code) {
    return { valid: false, error: 'Verification session does not match this task.' }
  }

  return { valid: true, code }
}
