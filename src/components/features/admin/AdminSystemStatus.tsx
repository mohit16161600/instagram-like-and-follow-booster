import { CheckCircle2, CircleAlert } from 'lucide-react'
import type { SystemHealth } from '@/lib/system/health'

export default function AdminSystemStatus({ health }: { health: SystemHealth }) {
  const checks = [
    { label: 'Database', ...health.supabase },
    { label: 'Tables', ...health.schema },
    { label: 'Instagram API', ...health.instagramApi },
  ]

  return (
    <ul className="card grid divide-y divide-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
      {checks.map(({ label, ok, message }) => (
        <li key={label} className="flex items-start gap-3 px-5 py-4">
          {ok ? (
            <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden />
          ) : (
            <CircleAlert className="mt-0.5 size-5 shrink-0 text-rose" aria-hidden />
          )}
          <div className="min-w-0">
            <p className="font-medium">{label}</p>
            <p className="text-sm break-words text-muted">{ok ? 'Working' : message}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}
