# Route Map

Complete mapping: **Route → Page → Server action → Database tables**

## Public routes

| Route | Page file | Auth | DB tables read |
|-------|-----------|------|----------------|
| `/` | `app/(site)/page.tsx` | Public, static | — |
| `/guides` | `app/(site)/guides/page.tsx` | Public, static | — |
| `/guides/<slug>` | `app/(site)/guides/<slug>/page.tsx` | Public, static | — |
| `/privacy` | `app/(site)/privacy/page.tsx` | Public, static | — |
| `/robots.txt`, `/sitemap.xml` | `app/robots.ts`, `app/sitemap.ts` | Public, static | — |
| `/login` | `app/(auth)/login/page.tsx` | Public | — |
| `/register` | `app/(auth)/register/page.tsx` | Public | — |
| `/api/health` | `app/api/health/route.ts` | Public | `users` |

## Protected routes (requires login)

| Route | Page file | Components | Actions | DB tables |
|-------|-----------|------------|---------|-----------|
| `/dashboard` | `(protected)/dashboard/page.tsx` | — | — | `users`, `tasks`, `actions` |
| `/tasks-feed` | `(protected)/tasks-feed/page.tsx` | `TaskCard` | `beginTaskVerification`, `verifyTaskCompletion`, `skipTask` | `tasks`, `actions`, `users` |
| `/create-task` | `(protected)/create-task/page.tsx` | — | `createTask` | `users`, `tasks` |
| `/profile` | `(protected)/profile/page.tsx` | — | `updateProfile` | `users` |

## Admin routes (requires `role = admin`)

| Route | Page file | Actions | DB tables |
|-------|-----------|---------|-----------|
| `/admin` | `admin/page.tsx` | `updateUserSettings` | `users`, `tasks`, `actions` |

## Proxy redirects

| Condition | Redirect |
|-----------|----------|
| Unauthenticated + protected route | → `/login` |
| Authenticated + `/login` or `/register` | → `/dashboard` |
| Non-admin + `/admin` | → `/dashboard` |

The home page, guides, privacy, `robots.txt` and `sitemap.xml` skip the proxy (`src/proxy.ts`), so they load from the
cache. They must not read cookies. `AuthSwitch` swaps the buttons for signed-in visitors in the browser.

`next.config.ts` sends `instagram-like-and-follow-booster.vercel.app` to `https://insta.mohitkoli.in` for good.

## Layout hierarchy

```
app/layout.tsx
├── (site)/layout.tsx          → public header + main + SiteFooter
├── (auth)/layout.tsx          → centered auth card
├── (protected)/layout.tsx     → Header (sidebar on desktop, tab bar on phones) + main + SiteFooter
└── admin/layout.tsx           → Admin sidebar shell
```
