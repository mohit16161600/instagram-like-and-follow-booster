# Environment Variables

Copy `.env.local.example` to `.env.local`. Never commit `.env.local`.

## Required

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anon key (browser-safe with RLS) |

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
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side key bypassing RLS — required for admin writes |
| `VERIFICATION_SECRET` | HMAC secret for like-task comment session tokens (auto-generated if omitted) |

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

## Security

- Never expose `SUPABASE_SERVICE_ROLE_KEY` or `META_APP_SECRET` to client code
- RLS policies (migration 002) protect data when only the anon key is used
- Instagram access tokens are stored server-side only (users table, RLS protected)
- Server actions prefer service role when available
