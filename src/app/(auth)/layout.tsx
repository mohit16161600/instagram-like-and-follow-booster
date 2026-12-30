import ExchangeLoop from '@/components/layout/ExchangeLoop'
import Logo from '@/components/layout/Logo'
import { POINTS } from '@/lib/constants/app'

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <aside className="sunset relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-end lg:p-14">
        <ExchangeLoop className="animate-orbit absolute -top-64 -right-40 size-[42rem] text-night/15" strokeWidth={14} />
        <p className="display relative text-6xl xl:text-7xl">
          Your first {POINTS.STARTING_BALANCE} points are free.
        </p>
        <p className="relative mt-6 max-w-md text-lg leading-8 font-medium">
          Enough to put {Math.floor(POINTS.STARTING_BALANCE / POINTS.TASK_CREATE_COST)} of your own tasks in front of
          other creators.
        </p>
      </aside>
      <div className="flex flex-col justify-center px-4 py-12 sm:px-10">
        <div className="mx-auto w-full max-w-md">
          <Logo />
          <div className="mt-12">{children}</div>
        </div>
      </div>
    </main>
  )
}
