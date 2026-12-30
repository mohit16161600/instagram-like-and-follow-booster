import Link from 'next/link'
import { APP_NAME, CONTACT_URL } from '@/lib/constants/app'
import { ROUTES } from '@/lib/constants/routes'

export default function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-7xl flex-col gap-x-8 gap-y-2 px-4 py-6 text-sm text-muted sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p>
          © {new Date().getFullYear()} {APP_NAME}. Not affiliated with Instagram or Meta.
        </p>
        <nav aria-label="Footer" className="-mx-2 flex flex-wrap">
          <Link href={ROUTES.GUIDES} className="p-2 hover:text-ink">
            Guides
          </Link>
          <Link href={ROUTES.PRIVACY} className="p-2 hover:text-ink">
            Privacy
          </Link>
          <a href={CONTACT_URL} className="p-2 hover:text-ink">
            Contact
          </a>
        </nav>
      </div>
    </footer>
  )
}
