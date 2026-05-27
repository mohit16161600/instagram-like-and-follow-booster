import { CheckCircle2, AlertTriangle } from 'lucide-react'
import type { SystemHealth } from '@/lib/system/health'

type AdminSystemStatusProps = {
  health: SystemHealth
}

export default function AdminSystemStatus({ health }: AdminSystemStatusProps) {
  const checks = [
    { label: 'Supabase database', ...health.supabase },
    { label: 'Instagram API config', ...health.instagramApi },
    { label: 'Database schema', ...health.schema },
  ]

  return (
    <section className="rounded-[28px] border border-white/10 bg-slate-950/70 p-6 shadow-lg shadow-slate-950/30">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-white">System status</h2>
          <p className="mt-1 text-sm text-slate-300">
            Live checks for database, schema, and Instagram verification setup.
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
            health.ok
              ? 'bg-emerald-400/15 text-emerald-200 ring-1 ring-emerald-400/25'
              : 'bg-rose-400/15 text-rose-200 ring-1 ring-rose-400/25'
          }`}
        >
          {health.ok ? 'All core checks passed' : 'Action required'}
        </span>
      </div>

      <ul className="mt-5 space-y-3">
        {checks.map((check) => (
          <li
            key={check.label}
            className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
          >
            {check.ok ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
            ) : (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            )}
            <div>
              <p className="text-sm font-semibold text-white">{check.label}</p>
              <p className="mt-1 text-xs leading-5 text-slate-400">
                {check.ok ? check.message : 'Unavailable'}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
