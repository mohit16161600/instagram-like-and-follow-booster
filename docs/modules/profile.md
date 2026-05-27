# Profile Module

## Purpose

Lets users set their Instagram username and profile link so task cards display accurate creator info.

## Files

| File | Role |
|------|------|
| `src/lib/actions/profile.ts` | `updateProfile` |
| `src/app/(protected)/profile/page.tsx` | Profile form |

## Validation

- Username: `[a-zA-Z0-9._]{1,30}` (Instagram rules)
- Profile link: valid URL

## Database

Updates `users.instagram_username` and `users.profile_link`.

## Cache invalidation

Revalidates `/profile` and `/dashboard` after save.
