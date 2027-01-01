# Profile Module

## Purpose

Lets users set their Instagram username. It names them on task cards, and their posts are looked up under it.

## Files

| File | Role |
|------|------|
| `src/lib/actions/profile.ts` | `updateProfile` |
| `src/app/(protected)/profile/page.tsx` | Profile form |

## Validation

- Username: `[a-zA-Z0-9._]{1,30}` (Instagram rules)
- Saved in lower case, without `@`; the profile link is built from it
- Cannot be changed while the user has active tasks

## Database

Updates `users.instagram_username` and `users.profile_link`.

## Cache invalidation

Revalidates `/profile`, `/dashboard`, `/tasks-feed` and `/create-task` after save.
