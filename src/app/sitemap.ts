import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/constants/app'
import { ROUTES } from '@/lib/constants/routes'
import { GUIDES, guidePath } from '@/lib/guides'

export default function sitemap(): MetadataRoute.Sitemap {
  // Both pages list the guides, so they change when a guide does.
  const newest = GUIDES.map((guide) => guide.updated).sort().at(-1)

  return [
    { url: SITE_URL, lastModified: newest },
    { url: `${SITE_URL}${ROUTES.GUIDES}`, lastModified: newest },
    ...GUIDES.map((guide) => ({ url: `${SITE_URL}${guidePath(guide.slug)}`, lastModified: guide.updated })),
    { url: `${SITE_URL}${ROUTES.PRIVACY}` },
  ]
}
