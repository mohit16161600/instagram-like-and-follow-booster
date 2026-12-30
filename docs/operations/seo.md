# SEO

| What | Where |
|------|-------|
| Site address used in canonical links, sitemap and structured data | `SITE_URL` in `src/lib/constants/app.ts` |
| Default title, description, canonical, share data | `src/app/layout.tsx` |
| Page titles and descriptions | `metadata` in each `page.tsx` |
| Guides (title, description, dates) | `src/lib/guides.ts` |
| Structured data | `(site)/page.tsx` for the site, `GuideArticle.tsx` for guides |

## Add a guide

1. Add an entry to `GUIDES` in `src/lib/guides.ts`.
2. Create `src/app/(site)/guides/<slug>/page.tsx`. Copy an existing one.

The sitemap, the guides list, the home page and the structured data update themselves.

When you change a guide, change its `updated` date too. Do not change the date without changing the text.

## Rules

- One page per question. Do not copy a guide with a few words changed.
- Do not invent reviews, ratings or user numbers. Google penalises fake ones.
- Google stopped showing FAQ results in May 2026, so FAQ markup is not used.
- Changing `SITE_URL` also means changing the redirect in `next.config.ts` and submitting the new sitemap.
- `/privacy` describes what the code does. Update it when you store or read something new.
