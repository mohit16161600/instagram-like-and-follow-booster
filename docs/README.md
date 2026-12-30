# InstaExchange Documentation

Single source of truth for architecture, modules, APIs, database, and operations.

## Quick links

| Section | Description |
|---------|-------------|
| [Architecture overview](./architecture/overview.md) | System design and tech stack |
| [Folder structure](./architecture/folder-structure.md) | Where every type of code lives |
| [Route map](./architecture/route-map.md) | Route → page → action → database |
| [Database tables](./database/tables.md) | Schema reference |
| [Migrations](./database/migrations.md) | How to apply schema changes |
| [Auth module](./modules/auth.md) | OTP login and session proxy |
| [Tasks module](./modules/tasks.md) | Earn points and create requests |
| [Profile module](./modules/profile.md) | Instagram profile settings |
| [Admin module](./modules/admin.md) | User moderation console |
| [HTTP routes](./apis/routes.md) | REST endpoints |
| [Server actions](./apis/server-actions.md) | Mutations and auth flows |
| [Authentication workflow](./workflows/authentication.md) | Sign-up and sign-in |
| [Point exchange workflow](./workflows/point-exchange.md) | Earn → spend loop |
| [Local setup](./deployment/setup.md) | Run the app locally |
| [Environment variables](./deployment/environment.md) | Required configuration |
| [Health checks](./operations/health-checks.md) | Monitoring Supabase connectivity |
| [SEO](./operations/seo.md) | Titles, sitemap, structured data, adding a guide |
| [Adding features](./maintenance/adding-features.md) | How to extend the platform |

## Project summary

**InstaExchange** is a Next.js 16 application backed by Supabase. Users earn points by completing Instagram engagement tasks (follow/like), then spend points to create their own engagement requests. Admins manage users from a dedicated console.

**Stack:** Next.js App Router · React 19 · TypeScript · Tailwind CSS 4 · Supabase Auth + Postgres · Lucide icons
