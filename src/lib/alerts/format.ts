import type { ProjectAlert } from '@/lib/alerts/types'
import { APP_NAME } from '@/lib/constants/app'
import { getAppEnvironmentLabel } from '@/lib/alerts/config'

export function formatError(error: unknown): string {
  if (error instanceof Error) {
    return error.stack ?? error.message
  }
  if (typeof error === 'string') return error
  try {
    return JSON.stringify(error)
  } catch {
    return String(error)
  }
}

export function buildAlertSubject(alert: ProjectAlert): string {
  const severity = alert.severity.toUpperCase()
  const hint = alert.detail?.slice(0, 80) ?? alert.userMessage?.slice(0, 80) ?? alert.action
  return `[${APP_NAME}] [${severity}] ${alert.category}/${alert.action} — ${hint}`
}

export function buildAlertTextBody(alert: ProjectAlert): string {
  const lines = [
    `${APP_NAME} project alert`,
    '================================',
    `Time:        ${new Date().toISOString()}`,
    `Environment: ${getAppEnvironmentLabel()}`,
    `Severity:    ${alert.severity}`,
    `Category:    ${alert.category}`,
    `Action:      ${alert.action}`,
    '',
    'User context',
    '------------',
    `User ID:     ${alert.userId ?? '—'}`,
    `User email:  ${alert.userEmail ?? '—'}`,
    '',
    'User message (shown in UI)',
    '--------------------------',
    alert.userMessage ?? '—',
    '',
    'Technical detail',
    '----------------',
    alert.detail ?? '—',
  ]

  if (alert.error) {
    lines.push('', 'Error trace', '-----------', formatError(alert.error))
  }

  if (alert.metadata && Object.keys(alert.metadata).length > 0) {
    lines.push('', 'Metadata', '--------', JSON.stringify(alert.metadata, null, 2))
  }

  lines.push('', '---', 'This alert was generated automatically by InstaExchange.')
  return lines.join('\n')
}

export function buildAlertHtmlBody(alert: ProjectAlert): string {
  const escape = (value: string) =>
    value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')

  const row = (label: string, value: string) =>
    `<tr><td style="padding:6px 12px;font-weight:600;color:#475569;vertical-align:top">${escape(label)}</td><td style="padding:6px 12px;color:#0f172a;white-space:pre-wrap">${escape(value)}</td></tr>`

  const metadata =
    alert.metadata && Object.keys(alert.metadata).length > 0
      ? `<pre style="background:#f8fafc;padding:12px;border-radius:8px;overflow:auto">${escape(JSON.stringify(alert.metadata, null, 2))}</pre>`
      : '<p>—</p>'

  const trace = alert.error
    ? `<pre style="background:#fff1f2;padding:12px;border-radius:8px;overflow:auto">${escape(formatError(alert.error))}</pre>`
    : '<p>—</p>'

  return `<!DOCTYPE html>
<html>
<body style="font-family:Segoe UI,Arial,sans-serif;background:#f8fafc;padding:24px">
  <div style="max-width:720px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:24px">
    <h1 style="margin:0 0 8px;color:#0f172a">${escape(APP_NAME)} alert</h1>
    <p style="margin:0 0 20px;color:#64748b">${escape(getAppEnvironmentLabel())} · ${escape(new Date().toISOString())}</p>
    <table style="width:100%;border-collapse:collapse;margin-bottom:20px">
      ${row('Severity', alert.severity)}
      ${row('Category', alert.category)}
      ${row('Action', alert.action)}
      ${row('User ID', alert.userId ?? '—')}
      ${row('User email', alert.userEmail ?? '—')}
      ${row('User message', alert.userMessage ?? '—')}
      ${row('Technical detail', alert.detail ?? '—')}
    </table>
    <h2 style="color:#0f172a;font-size:16px">Metadata</h2>
    ${metadata}
    <h2 style="color:#0f172a;font-size:16px">Error trace</h2>
    ${trace}
  </div>
</body>
</html>`
}
