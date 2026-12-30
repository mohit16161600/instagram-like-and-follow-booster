# Folder Structure

## Root layout

```
insta/
├── docs/                    # Central documentation (this folder)
├── public/                  # Static assets (currently minimal)
├── src/                     # Application source
├── supabase/migrations/     # Database schema (source of truth)
├── .env.local.example       # Environment template
├── next.config.ts           # Next.js + security headers
├── package.json
└── tsconfig.json
```

## `src/` layout

```
src/
├── app/                          # Next.js App Router (routes only)
│   ├── (site)/                   # Home, guides, privacy (public, static)
│   ├── (auth)/                   # Login & register (public)
│   ├── (protected)/              # Authenticated user workspace
│   ├── admin/                    # Admin console (role-gated)
│   ├── api/health/               # Health check endpoint
│   ├── layout.tsx                # Root HTML shell + metadata
│   ├── robots.ts, sitemap.ts     # Search engine files
│   ├── opengraph-image.png       # Picture shown when a link is shared
│   └── globals.css               # Tailwind + theme tokens
│
├── components/
│   ├── layout/                   # Header, footer, sign-out
│   └── features/
│       ├── auth/                 # AuthOtpForm
│       ├── tasks/                # TaskCard
│       └── user/                 # UserStats
│
├── lib/
│   ├── actions/                  # Server actions (all mutations)
│   ├── constants/                # Routes, points, cache paths
│   ├── supabase/                 # Client factories + proxy session
│   └── validation/               # Instagram URL validation
│
├── types/                        # Shared TypeScript types
└── proxy.ts                      # Auth proxy (Next.js 16 convention)
```

## Conventions

| Pattern | Rule |
|---------|------|
| **Pages stay thin** | Fetch data, render components — no business logic |
| **Actions in `lib/actions/`** | One file per domain: `auth`, `tasks`, `profile`, `admin`, `session` |
| **No duplicate utils** | Supabase clients live only in `lib/supabase/` |
| **No scattered docs** | All documentation lives under `/docs` |
| **Migrations numbered** | `000_`, `001_`, `002_` applied in order |

## Removed (cleanup)

The following were removed during enterprise consolidation:

- `src/utils/supabase/` — merged into `src/lib/supabase/`
- `src/app/**/actions.ts` — merged into `src/lib/actions/`
- `src/app/actions.ts` — merged into `src/lib/actions/session.ts`
- Duplicate login/register page logic — consolidated into `AuthOtpForm`
- `build.log` — temporary artifact
- Unused create-next-app SVG assets in `public/`
