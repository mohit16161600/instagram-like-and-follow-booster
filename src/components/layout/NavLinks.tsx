'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CirclePlus, Coins, LayoutDashboard, UserRound } from 'lucide-react'
import { ROUTES } from '@/lib/constants/routes'

const LINKS = [
  { href: ROUTES.DASHBOARD, label: 'Dashboard', icon: LayoutDashboard },
  { href: ROUTES.TASKS_FEED, label: 'Earn points', icon: Coins },
  { href: ROUTES.CREATE_TASK, label: 'Create task', icon: CirclePlus },
  { href: ROUTES.PROFILE, label: 'Profile', icon: UserRound },
]

/** `side` is the desktop sidebar menu; `bottom` is the thumb-reach tab bar on phones. */
export default function NavLinks({ placement }: { placement: 'side' | 'bottom' }) {
  const pathname = usePathname()
  const isSide = placement === 'side'

  return (
    <nav
      aria-label="Main"
      className={
        isSide
          ? 'hidden flex-col gap-1.5 md:mt-6 md:flex'
          : 'fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden'
      }
    >
      {LINKS.map(({ href, label, icon: Icon }) => {
        const isActive = pathname.startsWith(href)

        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? 'page' : undefined}
            className={
              isSide
                ? `flex min-h-12 items-center gap-3 rounded-2xl px-4 font-bold transition-colors ${isActive ? 'sunset' : 'text-muted hover:bg-raised hover:text-ink'}`
                : `flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-semibold ${isActive ? 'text-ink' : 'text-muted'}`
            }
          >
            {isSide ? (
              <Icon className="size-5" aria-hidden />
            ) : (
              <span className={`rounded-full px-4 py-1 ${isActive ? 'sunset' : ''}`}>
                <Icon className="size-5" aria-hidden />
              </span>
            )}
            {label}
          </Link>
        )
      })}
    </nav>
  )
}
