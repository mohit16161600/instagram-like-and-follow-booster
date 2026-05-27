# HTTP API Routes

## `GET /api/health`

**Purpose:** Verify Supabase connectivity and that the `users` table exists.

**Auth:** None required.

**Response (200):**
```json
{ "ok": true, "message": "Supabase connected (users table query succeeded)" }
```

**Response (502):**
```json
{ "ok": false, "message": "Supabase query failed", "details": "..." }
```

**File:** `src/app/api/health/route.ts`

## Future APIs

| Planned | Status |
|---------|--------|
| Webhook receiver | Not implemented |
| Public task API | Not implemented |
| Admin REST API | Not implemented (uses server actions) |

All mutations currently go through **server actions** (see [server-actions.md](./server-actions.md)), not REST endpoints.
