# Database Migrations

Apply migrations in order via the Supabase SQL editor or CLI.

| File | Purpose |
|------|---------|
| `000_initial_schema.sql` | Creates `users`, `tasks`, `actions` + signup trigger |
| `001_task_verification_flow.sql` | Adds `status`, `verification_input`, `review_notes` to actions |
| `002_row_level_security.sql` | Enables RLS + policies for all public tables |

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

Expected: `{ "ok": true, "message": "Supabase connected (users table query succeeded)" }`

## Making schema changes

1. Add a new numbered file: `003_description.sql`
2. Document the change in this file and `docs/database/tables.md`
3. Test on a staging Supabase project before production
