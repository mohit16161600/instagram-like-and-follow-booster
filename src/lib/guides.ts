import type { Metadata } from 'next'
import { ROUTES } from '@/lib/constants/routes'

/**
 * Every guide. The list page, the home page, the sitemap and the structured data all read this.
 * The home page shows the first four. To add one: add an entry here and a page at app/(site)/guides/<slug>/page.tsx.
 */
export const GUIDES = [
  {
    slug: 'like-for-like-instagram',
    title: 'Like for like on Instagram: is it allowed?',
    description:
      "What like for like means, what Instagram's rules say, what can happen to your account, and when it helps. From people who run a like exchange.",
    published: '2026-12-30',
    updated: '2026-12-30',
    lang: 'en',
  },
  {
    slug: 'how-to-get-more-likes-on-instagram',
    title: 'How to get more likes on Instagram',
    description:
      'Eight free ways to get more likes on posts and Reels, the numbers behind them, and how to find out why your likes dropped.',
    published: '2026-12-30',
    updated: '2026-12-30',
    lang: 'en',
  },
  {
    slug: 'instagram-par-followers-kaise-badhaye',
    title: 'Instagram par followers kaise badhaye: free tarike',
    description:
      'Bina app aur bina password ke Instagram par asli followers badhane ke 5 tarike, aur "followers badhane wala app" ka sach.',
    published: '2026-12-31',
    updated: '2026-12-31',
    lang: 'hi-Latn',
  },
  {
    slug: 'instagram-reels-par-views-kaise-badhaye',
    title: 'Instagram Reels par views kaise badhaye',
    description:
      'Reels par views nahi aa rahe? 6 cheezein check karo, 5 tarike apnao, aur jaano views 200 par ruk jayein to kya karna hai.',
    published: '2026-12-31',
    updated: '2026-12-31',
    lang: 'hi-Latn',
  },
  {
    slug: 'instagram-reach-down',
    title: 'Instagram reach down? Find the cause and fix it',
    description:
      'Check Account status, see whether you lost followers or non-followers, and fix what stops Instagram from recommending your posts.',
    published: '2026-12-31',
    updated: '2026-12-31',
    lang: 'en',
  },
  {
    slug: 'instagram-par-kitne-followers-par-paise-milte-hai',
    title: 'Instagram par kitne followers par paise milte hai?',
    description:
      'Gifts, Subscriptions, bonus aur brand deal mein kitne followers chahiye, views par paise milte hain ya nahi, aur 10k se pehle kamai kaise karein.',
    published: '2026-12-31',
    updated: '2026-12-31',
    lang: 'hi-Latn',
  },
  {
    slug: 'instagram-professional-account',
    title: 'How to switch to an Instagram professional account',
    description:
      'Pick Creator or Business, switch in a minute, link the right Facebook Page, and fix the reasons an account or Page does not show up.',
    published: '2026-12-30',
    updated: '2026-12-30',
    lang: 'en',
  },
  {
    slug: 'instagram-par-like-kaise-badhaye',
    title: 'Instagram par like kaise badhaye: free tarike',
    description:
      'Bina paise aur bina password diye Instagram par like badhane ke tarike, 7 din ka plan, aur "like badhane wala app" ka sach.',
    published: '2026-12-30',
    updated: '2026-12-30',
    lang: 'hi-Latn',
  },
] as const

export type GuideSlug = (typeof GUIDES)[number]['slug']

export const getGuide = (slug: GuideSlug) => GUIDES.find((guide) => guide.slug === slug)!
export const guidePath = (slug: GuideSlug) => `${ROUTES.GUIDES}/${slug}`

export function guideMetadata(slug: GuideSlug): Metadata {
  const { title, description } = getGuide(slug)
  return { title, description }
}
