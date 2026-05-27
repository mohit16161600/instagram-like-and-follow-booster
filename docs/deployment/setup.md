# Local Setup

## Prerequisites

- Node.js 20+
- npm
- Supabase project (free tier works)

## Steps

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.local.example .env.local
# Edit .env.local with your Supabase credentials

# 3. Apply database migrations (Supabase SQL Editor)
#    Run files in supabase/migrations/ in order

# 4. Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Serve production build |
| `npm run lint` | ESLint (zero warnings) |
| `npm run typecheck` | TypeScript check |

## Production build test

```bash
npm run build
npm run start
```

## Troubleshooting

| Issue | Fix |
|-------|-----|
| `/api/health` returns 502 | Check Supabase URL/key; ensure project is active |
| Redirect loop on login | Verify migrations applied; check `users` table exists |
| Admin panel inaccessible | Set `role = 'admin'` on your user row in Supabase |
