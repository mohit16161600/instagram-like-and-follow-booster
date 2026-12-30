import { APP_NAME } from '@/lib/constants/app'

export default function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-6 text-sm text-muted sm:flex-row sm:justify-between sm:px-6 lg:px-8">
        <p>
          © {new Date().getFullYear()} {APP_NAME}
        </p>
        <p>Not affiliated with Instagram or Meta.</p>
      </div>
    </footer>
  )
}
