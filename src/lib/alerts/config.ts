export function isAlertEmailConfigured(): boolean {
  const to = process.env.ALERT_EMAIL_TO?.trim()
  if (!to) return false

  const hasResend = Boolean(process.env.RESEND_API_KEY?.trim())
  const hasSmtp = Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim(),
  )

  return hasResend || hasSmtp
}

export function getAlertRecipient(): string {
  return process.env.ALERT_EMAIL_TO?.trim() ?? ''
}

export function getAlertFromAddress(): string {
  return (
    process.env.ALERT_EMAIL_FROM?.trim() ??
    process.env.SMTP_USER?.trim() ??
    'InstaExchange Alerts <alerts@instaexchange.local>'
  )
}

export function getAppEnvironmentLabel(): string {
  return process.env.NEXT_PUBLIC_APP_URL?.trim() ?? 'unknown-environment'
}
