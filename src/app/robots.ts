import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/constants/app'

// Signed-in pages are not listed here: search engines must be able to see their redirect and noindex.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
