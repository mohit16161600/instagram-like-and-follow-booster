# Database Migrations

Apply migrations in order via the Supabase SQL editor or CLI.

| File | Purpose |
|------|---------|
| `000_initial_schema.sql` | Creates `users`, `tasks`, `actions` + signup trigger |
| `001_task_verification_flow.sql` | Adds `status`, `verification_input`, `review_notes` to actions |
| `002_row_level_security.sql` | Enables RLS + policies for all public tables |
| `003_instagram_oauth.sql` | Instagram connection columns on users, `instagram_media_id` on tasks |
| `004_lock_down_writes.sql` | Browser roles become read-only, tokens hidden; adds `next_task`, `create_task`, `complete_task` |
| `005_starting_points_20.sql` | New accounts start with 20 points instead of 50 |
| `006_count_verification.sql` | Adds `task_claims` and `claim_task`; `next_task` no longer needs connected accounts |

**All of them are required.** Without 002 and 004 anyone holding the public anon key can read and change every row.

## Apply locally

1. Create a Supabase project at [supabase.com](https://supabase.com)
2. Open **SQL Editor**
3. Run each migration file in numeric order
4. Copy project URL and keys to `.env.local`

## Verify

```bash
npm run dev
curl http://localhost:3000/api/health
```

Expected: `"ok": true`, with `supabase.ok` and `schema.ok` both true.

Then run `supabase/checks/privileges.sql` in the SQL editor. It only reads; every row must say `ok = true`.

## Making schema changes

1. Add a new numbered file: `007_description.sql`
2. Document the change in this file and `docs/database/tables.md`
3. Test on a staging Supabase project before production
