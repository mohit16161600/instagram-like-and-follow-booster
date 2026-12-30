import type { Metadata } from 'next'
import { GuideList } from '@/components/features/guides/GuideArticle'

export const metadata: Metadata = {
  title: 'Instagram guides',
  description:
    'Plain guides on getting more Instagram likes, what like for like really does, and setting up a professional account. In English and Hinglish.',
}

export default function GuidesPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-6 pb-24 sm:px-6 lg:pt-12">
      <h1 className="display text-4xl sm:text-6xl">Instagram guides</h1>
      <p className="mt-6 text-lg leading-8 text-muted">What works, what does not, and what Instagram says about it.</p>
      <GuideList />
    </div>
  )
}
