# Tasks Module

## Purpose

Core exchange loop: earn points by completing others' tasks, spend points to create your own.

## Sub-features

### Earn points (`/tasks-feed`)

- Shows one task at a time (FIFO queue)
- User opens the Instagram link, does the task, then clicks Verify
- Verification runs through the Meta Graph API (see `docs/workflows/point-exchange.md`)
- Failed and skipped tasks are recorded as `actions.status = 'rejected'`

### Create task (`/create-task`)

- Costs 20 points
- Validates Instagram URL shape + optional reachability probe
- SQL function `create_task` charges the points and inserts the task in one transaction

## Files

| File | Role |
|------|------|
| `src/lib/actions/tasks.ts` | `createTask`, `beginTaskVerification`, `verifyTaskCompletion`, `skipTask` |
| `src/lib/tasks/queue.ts` | Loads the current queue task (SQL function `next_task`) |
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
- User cannot retry a task they failed or skipped; Meta/API errors do not lock it
- Tasks whose owner is banned, disconnected or has an expired token are left out
- Only the current queue head can be opened/claimed
