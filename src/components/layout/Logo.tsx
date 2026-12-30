import Link from 'next/link'
import { ArrowLeftRight } from 'lucide-react'
import { APP_NAME } from '@/lib/constants/app'

export default function Logo({ href = '/' }: { href?: string }) {
  return (
    <Link href={href} aria-label={APP_NAME} className="flex shrink-0 items-center gap-2.5 rounded-lg">
      <span className="sunset flex size-9 items-center justify-center rounded-xl">
        <ArrowLeftRight className="size-5" strokeWidth={3} aria-hidden />
      </span>
      <span className="display text-sm max-[380px]:hidden sm:text-lg">{APP_NAME}</span>
    </Link>
  )
}
