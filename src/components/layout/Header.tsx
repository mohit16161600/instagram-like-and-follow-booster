import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import ConfirmSignOutButton from '@/components/layout/ConfirmSignOutButton'
import Logo from '@/components/layout/Logo'
import NavLinks from '@/components/layout/NavLinks'
import UserStats, { UserStatsSkeleton } from '@/components/features/user/UserStats'
import { ROUTES } from '@/lib/constants/routes'

/** A top bar on phones, the same element is the left sidebar from `md` up. */
export default async function Header() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  return (
    <>
      <header className="sticky top-0 z-40 flex h-16 items-center border-b border-line bg-surface px-4 md:fixed md:inset-y-0 md:left-0 md:h-auto md:w-64 md:flex-col md:items-stretch md:overflow-y-auto md:border-r md:border-b-0 md:px-4 md:py-6">
        <div className="md:px-2">
          <Logo href={ROUTES.DASHBOARD} />
        </div>
        <NavLinks placement="side" />
        <div className="ml-auto flex items-center gap-1 md:mt-auto md:ml-0 md:flex-col md:items-stretch md:gap-2 md:pt-6">
          <Suspense fallback={<UserStatsSkeleton />}>
            <UserStats userId={user.id} />
          </Suspense>
          <ConfirmSignOutButton
            label="Log out"
            className="btn btn-ghost px-2.5 max-md:[&>span]:sr-only md:w-full md:justify-start md:px-4"
            iconClassName="size-4"
          />
        </div>
      </header>
      <NavLinks placement="bottom" />
    </>
  )
}
