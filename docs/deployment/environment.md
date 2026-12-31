# Environment Variables

Copy `.env.local.example` to `.env.local`. Never commit `.env.local`.

## Required

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anon key (browser-safe once all migrations are applied) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only key. Every database write uses it: tasks, points, profile, Instagram connection, admin |

## Required for real Instagram verification

| Variable | Description |
|----------|-------------|
| `META_APP_ID` | Meta Developer app ID |
| `META_APP_SECRET` | Meta Developer app secret |
| `NEXT_PUBLIC_APP_URL` | App URL (OAuth redirect base) |

Without Meta credentials, task verification returns a configuration error — no fake or timer-based approval.

## Recommended

| Variable | Description |
|----------|-------------|
| `VERIFICATION_SECRET` | HMAC secret for like-task comment session tokens and OAuth state (falls back to the service role key) |

## Example

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
META_APP_ID=your-meta-app-id
META_APP_SECRET=your-meta-app-secret
```

## Meta Developer setup

1. Create an app at [developers.facebook.com](https://developers.facebook.com)
2. Add **Instagram Graph API** product
3. Set OAuth redirect URI: `{NEXT_PUBLIC_APP_URL}/api/instagram/callback`
4. Users connect via Profile → requires Instagram Business/Creator linked to a Facebook Page

## Vercel deployment

Add the same variables in **Project Settings → Environment Variables** for Production, Preview, and Development.

`vercel.json` runs the server code in Seoul (`icn1`) because the Supabase database is there. Every page reads the database several times, so if the database moves, move this too.

## Security

- Never expose `SUPABASE_SERVICE_ROLE_KEY` or `META_APP_SECRET` to client code
- The anon key is read-only and cannot read Instagram tokens (migrations 002 and 004)
- `createServiceClient()` bypasses RLS, so check the signed-in user before using it
