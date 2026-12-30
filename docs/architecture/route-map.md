# Route Map

Complete mapping: **Route → Page → Server action → Database tables**

## Public routes

| Route | Page file | Auth | DB tables read |
|-------|-----------|------|----------------|
| `/` | `app/page.tsx` | Optional | — (auth session only) |
| `/login` | `app/(auth)/login/page.tsx` | Public | — |
| `/register` | `app/(auth)/register/page.tsx` | Public | — |
| `/api/health` | `app/api/health/route.ts` | Public | `users` |

## Protected routes (requires login)

| Route | Page file | Components | Actions | DB tables |
|-------|-----------|------------|---------|-----------|
| `/dashboard` | `(protected)/dashboard/page.tsx` | — | — | `users`, `tasks`, `actions` |
| `/tasks-feed` | `(protected)/tasks-feed/page.tsx` | `TaskCard` | `beginTaskVerification`, `verifyTaskCompletion`, `skipTask` | `tasks`, `actions`, `users` |
| `/create-task` | `(protected)/create-task/page.tsx` | — | `createTask` | `users`, `tasks` |
| `/profile` | `(protected)/profile/page.tsx` | — | `updateProfile` | `users` |

## Admin routes (requires `role = admin`)

| Route | Page file | Actions | DB tables |
|-------|-----------|---------|-----------|
| `/admin` | `admin/page.tsx` | `updateUserSettings` | `users`, `tasks`, `actions` |

## Proxy redirects

| Condition | Redirect |
|-----------|----------|
| Unauthenticated + protected route | → `/login` |
| Authenticated + `/login` or `/register` | → `/dashboard` |
| Non-admin + `/admin` | → `/dashboard` |

## Layout hierarchy

```
app/layout.tsx
├── (auth)/layout.tsx          → centered auth card
├── (protected)/layout.tsx     → Header (sidebar on desktop, tab bar on phones) + main + SiteFooter
└── admin/layout.tsx           → Admin sidebar shell
```
