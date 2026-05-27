import type { ProjectAlert } from '@/lib/alerts/types'

const COOLDOWN_MS = 5 * 60 * 1000
const recentAlerts = new Map<string, number>()

function buildDedupeKey(alert: ProjectAlert): string {
  const detail = alert.detail?.slice(0, 120) ?? ''
  return [alert.severity, alert.category, alert.action, detail].join('|')
}

export function shouldSendAlert(alert: ProjectAlert): boolean {
  const key = buildDedupeKey(alert)
  const lastSent = recentAlerts.get(key)
  const now = Date.now()

  if (lastSent && now - lastSent < COOLDOWN_MS) {
    return false
  }

  recentAlerts.set(key, now)

  if (recentAlerts.size > 200) {
    for (const [storedKey, timestamp] of recentAlerts) {
      if (now - timestamp > COOLDOWN_MS) {
        recentAlerts.delete(storedKey)
      }
    }
  }

  return true
}
