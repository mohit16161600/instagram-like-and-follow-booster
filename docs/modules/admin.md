# Admin Module

## Purpose

Operations console for platform administrators — user moderation, point adjustments, role management.

## Access control

- Proxy redirects non-admins away from `/admin`
- `admin/layout.tsx` verifies `users.role = 'admin'`
- Server action `updateUserSettings` re-checks admin role

## Files

| File | Role |
|------|------|
| `src/lib/actions/admin.ts` | `updateUserSettings` |
| `src/app/admin/page.tsx` | User management table |
| `src/app/admin/layout.tsx` | Admin shell + sidebar |

## Capabilities

| Action | Field updated |
|--------|---------------|
| Ban / unban | `users.banned` |
| Adjust points | `users.points` (0 – 1,000,000) |
| Change email | `users.email` |
| Change Instagram | `users.instagram_username` |
| Change role | `users.role` |

## Safety guards

- Admins cannot ban or demote themselves
- Input validation on all fields
- Search and bulk moderation UI are placeholders (not yet implemented)
