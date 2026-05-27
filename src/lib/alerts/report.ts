import { isAlertEmailConfigured } from '@/lib/alerts/config'
import { shouldSendAlert } from '@/lib/alerts/dedupe'
import { formatError } from '@/lib/alerts/format'
import { sendProjectAlertEmail } from '@/lib/alerts/send-email'
import type { AlertCategory, AlertSeverity, ProjectAlert } from '@/lib/alerts/types'
import { createClient } from '@/lib/supabase/server'

type ReportIssueInput = Omit<ProjectAlert, 'severity'> & {
  severity?: AlertSeverity
}

export async function getAlertUserContext(): Promise<{
  userId: string | null
  userEmail: string | null
}> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    return { userId: user?.id ?? null, userEmail: user?.email ?? null }
  } catch {
    return { userId: null, userEmail: null }
  }
}

/** Fire-and-forget operator alert. Never blocks the user flow. */
export function reportProjectIssue(input: ReportIssueInput): void {
  const alert: ProjectAlert = {
    severity: input.severity ?? 'error',
    category: input.category,
    action: input.action,
    userMessage: input.userMessage,
    detail: input.detail ?? (input.error ? formatError(input.error) : undefined),
    error: input.error,
    userId: input.userId,
    userEmail: input.userEmail,
    metadata: input.metadata,
  }

  if (!shouldSendAlert(alert)) {
    console.error('[alert/deduped]', alert.category, alert.action, alert.detail)
    return
  }

  console.error('[alert]', alert.category, alert.action, alert.detail ?? alert.userMessage)

  if (!isAlertEmailConfigured()) {
    console.error('[alert] Email not configured — set ALERT_EMAIL_TO and RESEND_API_KEY or SMTP_* in .env.local')
    return
  }

  void sendProjectAlertEmail(alert).catch((sendError) => {
    console.error('[alert/send-failed]', sendError)
  })
}

export function reportProjectIssueWithUserContext(
  input: Omit<ReportIssueInput, 'userId' | 'userEmail'> & {
    userId?: string | null
    userEmail?: string | null
  },
): void {
  void (async () => {
    const context =
      input.userId !== undefined || input.userEmail !== undefined
        ? { userId: input.userId ?? null, userEmail: input.userEmail ?? null }
        : await getAlertUserContext()

    reportProjectIssue({
      ...input,
      userId: context.userId,
      userEmail: input.userEmail ?? context.userEmail,
    })
  })()
}

export function reportAuthIssue(
  action: string,
  options: {
    userEmail?: string | null
    userMessage?: string
    detail?: string
    error?: unknown
    severity?: AlertSeverity
  },
): void {
  reportProjectIssue({
    severity: options.severity ?? 'error',
    category: 'auth',
    action,
    userEmail: options.userEmail,
    userMessage: options.userMessage,
    detail: options.detail,
    error: options.error,
  })
}

export function reportSystemIssue(
  action: string,
  options: {
    category?: AlertCategory
    userMessage?: string
    detail?: string
    error?: unknown
    severity?: AlertSeverity
    metadata?: ProjectAlert['metadata']
  } = {},
): void {
  reportProjectIssue({
    severity: options.severity ?? 'error',
    category: options.category ?? 'system',
    action,
    userMessage: options.userMessage,
    detail: options.detail,
    error: options.error,
    metadata: options.metadata,
  })
}
