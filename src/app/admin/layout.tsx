import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import ConfirmSignOutButton from '@/components/layout/ConfirmSignOutButton'
import Logo from '@/components/layout/Logo'
import { ROUTES } from '@/lib/constants/routes'

export const metadata: Metadata = { title: 'Admin', robots: { index: false } }

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect(ROUTES.LOGIN)
  }

  const { data: profile } = await supabase.from('users').select('role').eq('id', user.id).single()

  if (profile?.role !== 'admin') {
    redirect(ROUTES.DASHBOARD)
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-line bg-surface">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
          <Logo href={ROUTES.ADMIN} />
          <span className="badge sunset text-night">Admin</span>
          <div className="ml-auto flex items-center gap-1">
            <Link href={ROUTES.DASHBOARD} aria-label="Back to app" className="btn btn-ghost px-2.5">
              <ArrowLeft className="size-4" aria-hidden />
              <span className="hidden sm:inline">Back to app</span>
            </Link>
            <ConfirmSignOutButton
              label="Log out"
              className="btn btn-ghost px-2.5 [&>span]:sr-only"
              iconClassName="size-4"
            />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">{children}</main>
    </div>
  )
}
