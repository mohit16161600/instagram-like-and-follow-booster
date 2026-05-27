# Health Checks

## Endpoint

`GET /api/health`

## What it checks

1. Supabase client can connect
2. `users` table exists and is queryable
3. No sensitive data is returned

## Monitoring integration

Use this endpoint for:

- Uptime monitors (Pingdom, UptimeRobot, etc.)
- Vercel deployment health checks
- CI smoke tests after deploy

## Expected statuses

| Status | Meaning |
|--------|---------|
| 200 + `ok: true` | Database reachable |
| 502 | Supabase query failed (check env + project status) |
| 500 | Unexpected server error |

## Local check

```bash
curl -s http://localhost:3000/api/health | jq
```
