# Adding Features

## Add a new page

1. Create route under `src/app/` in the appropriate group:
   - Public → root or `(auth)/`
   - Authenticated → `(protected)/`
   - Admin → `admin/`
2. Add route prefix to `src/lib/constants/routes.ts` if protected
3. Update proxy guards in `src/lib/supabase/proxy.ts` if needed
4. Document in `docs/architecture/route-map.md`

## Add a server action

1. Create or extend a file in `src/lib/actions/`
2. Start file with `'use server'`
3. Use `createClient()` from `@/lib/supabase/server`
4. Call `revalidatePath()` for affected routes (use `CACHE_PATHS` constants)
5. Document in `docs/apis/server-actions.md`

## Add a UI component

| Type | Location |
|------|----------|
| Layout (header, footer) | `src/components/layout/` |
| Feature-specific | `src/components/features/<domain>/` |

## Add a database table

1. Create `supabase/migrations/00N_description.sql`
2. Add RLS policies in the same or follow-up migration
3. Add TypeScript types in `src/types/database.ts`
4. Document in `docs/database/tables.md`

## Add business constants

Add to `src/lib/constants/app.ts` — never hardcode magic numbers in actions or components.

## Add validation logic

Add to `src/lib/validation/` — keep actions thin.

## Checklist before merge

- [ ] `npm run typecheck` passes
- [ ] `npm run lint` passes
- [ ] `npm run build` passes
- [ ] Documentation updated in `/docs`
- [ ] No duplicate files in old locations
