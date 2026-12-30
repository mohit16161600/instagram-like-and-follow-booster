import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/constants/app'
import { ROUTES } from '@/lib/constants/routes'
import { GUIDES, guidePath } from '@/lib/guides'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL },
    { url: `${SITE_URL}${ROUTES.GUIDES}` },
    ...GUIDES.map((guide) => ({ url: `${SITE_URL}${guidePath(guide.slug)}`, lastModified: guide.updated })),
    { url: `${SITE_URL}${ROUTES.PRIVACY}` },
  ]
}
