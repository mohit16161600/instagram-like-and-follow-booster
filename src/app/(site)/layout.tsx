import Link from 'next/link'
import AuthSwitch from '@/components/layout/AuthSwitch'
import Logo from '@/components/layout/Logo'
import SiteFooter from '@/components/layout/SiteFooter'
import { ROUTES } from '@/lib/constants/routes'

/** Public pages. Built once and the same for everyone, so do not read cookies here. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <header className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo />
        <div className="flex items-center gap-1 sm:gap-2">
          <Link href={ROUTES.GUIDES} className="btn btn-ghost max-md:hidden">
            Guides
          </Link>
          <AuthSwitch
            member={
              <Link href={ROUTES.DASHBOARD} className="btn btn-primary">
                Dashboard
              </Link>
            }
            guest={
              <>
                <Link href={ROUTES.LOGIN} className="btn btn-ghost max-sm:px-3">
                  Log in
                </Link>
                <Link href={ROUTES.REGISTER} className="btn btn-primary max-sm:px-4">
                  Sign up
                </Link>
              </>
            }
          />
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  )
}
