# InstaExchange

Point-based Instagram engagement exchange built with Next.js 16 and Supabase.

Users earn points by completing follow/like tasks, then spend points to create their own engagement requests.

## Quick start

```bash
npm install
cp .env.local.example .env.local   # add Supabase credentials
npm run dev
```

Apply migrations from `supabase/migrations/` in your Supabase project, then verify:

```bash
curl http://localhost:3000/api/health
```

## Documentation

All architecture, API, database, and workflow documentation lives in **[`/docs`](./docs/README.md)**.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Serve production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |

## Project structure

```
src/
├── app/              Routes (pages, layouts, API)
├── components/       layout/ + features/
├── lib/              actions, constants, supabase, validation
├── types/            Shared TypeScript types
└── proxy.ts          Auth session proxy
docs/                 Central documentation
supabase/migrations/  Database schema
```

See [docs/architecture/folder-structure.md](./docs/architecture/folder-structure.md) for the full layout.
