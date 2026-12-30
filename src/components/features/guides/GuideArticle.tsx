import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import JsonLd from '@/components/layout/JsonLd'
import { APP_NAME, POINTS, SITE_URL } from '@/lib/constants/app'
import { ROUTES } from '@/lib/constants/routes'
import { getGuide, guidePath, GUIDES, type GuideSlug } from '@/lib/guides'

const COPY = {
  en: { updated: 'Updated', cta: 'Try the exchange', start: `Start with ${POINTS.STARTING_BALANCE} free points`, more: 'More guides' },
  'hi-Latn': { updated: 'Update', cta: 'Exchange try karo', start: `${POINTS.STARTING_BALANCE} free points se shuru karo`, more: 'Aur guides' },
}

export default function GuideArticle({ slug, children }: { slug: GuideSlug; children: React.ReactNode }) {
  const guide = getGuide(slug)
  const copy = COPY[guide.lang]
  const url = `${SITE_URL}${guidePath(slug)}`
  const publisher = { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: APP_NAME, url: SITE_URL }

  return (
    <div className="mx-auto max-w-3xl px-4 pt-6 pb-20 sm:px-6 lg:pt-12">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Article',
              headline: guide.title,
              description: guide.description,
              image: `${SITE_URL}/opengraph-image.png`,
              datePublished: guide.published,
              dateModified: guide.updated,
              inLanguage: guide.lang,
              mainEntityOfPage: url,
              author: publisher,
              publisher,
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: APP_NAME, item: SITE_URL },
                { '@type': 'ListItem', position: 2, name: 'Guides', item: `${SITE_URL}${ROUTES.GUIDES}` },
                { '@type': 'ListItem', position: 3, name: guide.title },
              ],
            },
          ],
        }}
      />

      <nav aria-label="Breadcrumb" className="text-sm">
        <Link href={ROUTES.GUIDES} className="link">
          Guides
        </Link>
      </nav>

      <article lang={guide.lang}>
        <h1 className="display mt-5 text-4xl sm:text-6xl">{guide.title}</h1>
        <p className="mt-6 text-sm text-muted">
          {copy.updated}{' '}
          <time dateTime={guide.updated}>
            {new Date(guide.updated).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}
          </time>
        </p>
        <div className="article mt-10">{children}</div>
      </article>

      <aside className="sunset mt-16 flex flex-wrap items-center justify-between gap-6 rounded-3xl p-7 sm:p-10">
        <p className="display text-3xl sm:text-4xl">{copy.cta}</p>
        <Link href={ROUTES.REGISTER} className="btn btn-night btn-lg max-sm:w-full max-sm:px-4">
          {copy.start}
          <ArrowRight className="size-5" aria-hidden />
        </Link>
      </aside>

      <section className="mt-16">
        <h2 className="display text-2xl">{copy.more}</h2>
        <GuideList guides={GUIDES.filter((other) => other.slug !== slug)} />
      </section>
    </div>
  )
}

export function GuideList({ guides = GUIDES }: { guides?: readonly (typeof GUIDES)[number][] }) {
  return (
    <ul className="mt-6 divide-y divide-line border-y border-line">
      {guides.map(({ slug, title, description, lang }) => (
        <li key={slug} lang={lang}>
          <Link href={guidePath(slug)} className="group flex items-center justify-between gap-6 py-6">
            <span>
              <span className="block text-xl font-bold group-hover:text-gold">{title}</span>
              <span className="mt-2 block leading-7 text-muted">{description}</span>
            </span>
            <ArrowRight className="size-6 shrink-0 text-gold transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  )
}
