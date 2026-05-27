export type AlertSeverity = 'info' | 'warning' | 'error' | 'critical'

export type AlertCategory =
  | 'auth'
  | 'tasks'
  | 'instagram'
  | 'profile'
  | 'admin'
  | 'system'
  | 'api'

export type ProjectAlert = {
  severity: AlertSeverity
  category: AlertCategory
  action: string
  /** Message shown to the user (if any). */
  userMessage?: string
  /** Technical detail for the operator inbox. */
  detail?: string
  error?: unknown
  userId?: string | null
  userEmail?: string | null
  metadata?: Record<string, string | number | boolean | null | undefined>
}
