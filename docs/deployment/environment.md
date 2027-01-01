# Environment Variables

Copy `.env.local.example` to `.env.local`. Never commit `.env.local`.

## Required

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anon key (browser-safe once all migrations are applied) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only key. Every database write uses it: tasks, points, profile, admin |
| `NEXT_PUBLIC_APP_URL` | App URL, used in login emails and alerts |

## Required to create and check tasks

| Variable | Description |
|----------|-------------|
| `INSTAGRAM_ACCESS_TOKEN` | Token of the site owner. Reads public counts of other accounts |
| `INSTAGRAM_ACCOUNT_ID` | ID of the site owner's Instagram Business or Creator account |

One account serves the whole site; members connect nothing. Without these two, creating and checking tasks answers "temporarily unavailable". There is no fake or timer-based approval.

## Example

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
INSTAGRAM_ACCESS_TOKEN=your-long-lived-token
INSTAGRAM_ACCOUNT_ID=your-instagram-business-account-id
```

## Meta Developer setup

1. Switch your own Instagram to a Business or Creator account and link it to a Facebook Page you control
2. Create a Business app at [developers.facebook.com](https://developers.facebook.com) and add the Instagram product with Facebook login
3. In the [Graph API Explorer](https://developers.facebook.com/tools/explorer) pick the app and generate a user token with `instagram_basic`, `instagram_manage_insights`, `pages_read_engagement` and `pages_show_list`
4. Run `me/accounts?fields=name,instagram_business_account`. The `id` inside `instagram_business_account` is `INSTAGRAM_ACCOUNT_ID`
5. Paste the token into the [Access Token Debugger](https://developers.facebook.com/tools/debug/accesstoken) and press **Extend Access Token**. The long one is `INSTAGRAM_ACCESS_TOKEN`
6. Test in the Explorer: `INSTAGRAM_ACCOUNT_ID?fields=business_discovery.username(instagram){followers_count}`

The extended token lasts about 60 days, so repeat steps 3 and 5 before it ends. If counts stop working and the log shows error code 190, it has expired.

Reading public counts with your own account needs Standard Access only, so no App Review. Meta's [Developer Policies](https://developers.facebook.com/devpolicy/) forbid exchanging likes and followers, so Meta can still block the app.

## Vercel deployment

Add the same variables in **Project Settings → Environment Variables** for Production, Preview, and Development.

`vercel.json` runs the server code in Seoul (`icn1`) because the Supabase database is there. Every page reads the database several times, so if the database moves, move this too.

## Security

- Never expose `SUPABASE_SERVICE_ROLE_KEY` or `INSTAGRAM_ACCESS_TOKEN` to client code
- The anon key is read-only and cannot read Instagram tokens (migrations 002 and 004)
- `createServiceClient()` bypasses RLS, so check the signed-in user before using it
