import { reportProjectIssue } from '@/lib/alerts/report'

const GENERIC = {
  auth: 'We could not send a login code right now. Please try again in a few minutes.',
  service: 'Something went wrong. Please try again later.',
  instagram: 'Instagram verification is temporarily unavailable. Please try again later.',
} as const

type ErrorKind = keyof typeof GENERIC

type HandleFailureOptions = {
  category: 'auth' | 'tasks' | 'instagram' | 'profile' | 'admin' | 'system' | 'api'
  action: string
  kind?: ErrorKind
  userEmail?: string | null
  userId?: string | null
  detail?: string
  metadata?: Record<string, string | number | boolean | null | undefined>
}

/** Log + email operator; return a safe message for end users. */
export function handleUserFacingFailure(
  error: unknown,
  options: HandleFailureOptions,
): string {
  const userMessage = GENERIC[options.kind ?? 'service']

  reportProjectIssue({
    severity: 'error',
    category: options.category,
    action: options.action,
    userMessage,
    detail: options.detail,
    error,
    userEmail: options.userEmail,
    userId: options.userId,
    metadata: options.metadata,
  })

  console.error(`[${options.category}/${options.action}]`, error)
  return userMessage
}

export function toUserFacingError(
  error: unknown,
  kind: ErrorKind = 'service',
  context?: string,
): string {
  const slash = context?.indexOf('/') ?? -1
  const category = slash > 0 ? context!.slice(0, slash) : 'system'
  const action = slash > 0 ? context!.slice(slash + 1) : context ?? 'unknown'

  return handleUserFacingFailure(error, {
    category: category as HandleFailureOptions['category'],
    action,
    kind,
  })
}

export function authUnavailableMessage(): string {
  return GENERIC.auth
}

export function serviceUnavailableMessage(): string {
  return GENERIC.service
}

export function instagramUnavailableMessage(): string {
  return GENERIC.instagram
}

export function hasSupabaseConfig(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  return Boolean(url && anonKey && url.includes('.supabase.co'))
}
