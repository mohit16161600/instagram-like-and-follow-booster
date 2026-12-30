# Server Actions

All server actions live in `src/lib/actions/`. They are invoked from client components or form actions.

## Auth (`lib/actions/auth.ts`)

| Action | Input | Output | Auth |
|--------|-------|--------|------|
| `sendOTP` | `email` | `{ success }` or `{ error }` | None |
| `verifyOTP` | `email`, `token` | Redirect or `{ error }` | None |

## Session (`lib/actions/session.ts`)

| Action | Input | Output | Auth |
|--------|-------|--------|------|
| `signOutAction` | — | Redirect to `/login` | Required |

## Tasks (`lib/actions/tasks.ts`)

| Action | Input | Output | Auth |
|--------|-------|--------|------|
| `createTask` | `task_type`, `instagram_link` | `{ success }` or `{ error }` | Required |
| `beginTaskVerification` | `taskId` | `{ success, instructions }`, `{ unavailable }` or `{ error }` | Required |
| `verifyTaskCompletion` | `taskId`, `sessionToken` (like tasks) | `{ success, reward }`, `{ locked, error }`, `{ unavailable }` or `{ error }` | Required |
| `skipTask` | `taskId` | `{ success }` or `{ error }` | Required |

## Profile (`lib/actions/profile.ts`)

| Action | Input | Output | Auth |
|--------|-------|--------|------|
| `updateProfile` | `instagram_username`, `profile_link` | `{ success }` or `{ error }` | Required |

## Admin (`lib/actions/admin.ts`)

| Action | Input | Output | Auth |
|--------|-------|--------|------|
| `updateUserSettings` | `user_id`, `action`, field values | `{ success }` or `{ error }` | Admin only |

### Admin action types

`ban` · `points` · `email` · `instagram_username` · `role`

## Deprecated (removed)

The following scattered action files were consolidated and deleted:

- `src/app/actions.ts`
- `src/app/(auth)/actions.ts`
- `src/app/(protected)/**/actions.ts`
- `src/app/admin/actions.ts`
