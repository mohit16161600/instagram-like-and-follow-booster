# Tasks Module

## Purpose

Core exchange loop: earn points by completing others' tasks, spend points to create your own.

## Sub-features

### Earn points (`/tasks-feed`)

- Shows one task at a time (FIFO queue)
- User opens Instagram link, waits 2s, claims points
- Verification: username match (follow) or URL match (like)
- Failed attempts recorded as `actions.status = 'rejected'`

### Create task (`/create-task`)

- Costs 20 points
- Validates Instagram URL shape + optional reachability probe
- Optimistic-lock deduction prevents double-spend

## Files

| File | Role |
|------|------|
| `src/lib/actions/tasks.ts` | `createTask`, `checkTaskAvailability`, `completeTaskAction` |
| `src/lib/validation/instagram.ts` | URL/username validation |
| `src/lib/constants/app.ts` | Point values and limits |
| `src/components/features/tasks/TaskCard.tsx` | Task UI + client verification flow |
| `src/app/(protected)/tasks-feed/page.tsx` | Feed page (server) |
| `src/app/(protected)/create-task/page.tsx` | Create form (client) |

## Point economics

| Action | Points |
|--------|--------|
| Complete follow task | +2 |
| Complete like task | +1 |
| Create new task | −20 |

## Queue rules

- Tasks ordered by `created_at ASC`
- User cannot see their own tasks in the feed
- User cannot retry a task they already attempted
- Only the current queue head can be opened/claimed
