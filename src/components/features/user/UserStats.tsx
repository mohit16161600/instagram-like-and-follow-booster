import Link from 'next/link'
import { ShieldCheck } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { ROUTES } from '@/lib/constants/routes'

export function UserStatsSkeleton() {
  return <div className="h-9 w-20 animate-pulse rounded-full bg-raised md:h-14 md:w-full md:rounded-2xl" />
}

export default async function UserStats({ userId }: { userId: string }) {
  const supabase = await createClient()
  const { data } = await supabase.from('users').select('points, role').eq('id', userId).single()

  return (
    <>
      {data?.role === 'admin' && (
        <Link
          href={ROUTES.ADMIN}
          aria-label="Admin panel"
          className="btn btn-ghost px-2.5 md:order-last md:justify-start md:px-4"
        >
          <ShieldCheck className="size-4" aria-hidden />
          <span className="hidden md:inline">Admin</span>
        </Link>
      )}
      <div className="flex items-center gap-2 rounded-full bg-raised py-1.5 pr-4 pl-2 md:gap-3 md:rounded-2xl md:p-4">
        <span className="coin size-6 md:size-8" aria-hidden />
        <span className="display text-base whitespace-nowrap tabular-nums md:text-xl">{data?.points ?? 0} pts</span>
      </div>
    </>
  )
}
