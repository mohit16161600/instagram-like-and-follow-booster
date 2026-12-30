import type { Metadata } from 'next'
import Header from '@/components/layout/Header'
import SiteFooter from '@/components/layout/SiteFooter'

export const metadata: Metadata = { robots: { index: false } }

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    // The bottom padding keeps content clear of the phone tab bar.
    <div className="flex min-h-screen flex-col pb-18 md:pb-0 md:pl-64">
      <Header />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">{children}</main>
      <SiteFooter />
    </div>
  )
}
