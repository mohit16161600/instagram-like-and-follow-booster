# Tasks Module

## Purpose

Core exchange loop: earn points by completing others' tasks, spend points to create your own.

## Sub-features

### Earn points (`/tasks-feed`)

- Shows one task at a time (FIFO queue)
- User presses Start, opens Instagram, does the task and comes back; the check then starts by itself
- The like or follower count must have gone up since Start (see `docs/workflows/point-exchange.md`)
- Failed and skipped tasks are recorded as `actions.status = 'rejected'`

### Create task (`/create-task`)

- Costs 20 points
- The post or profile must belong to the saved username and its count must be readable
- SQL function `create_task` charges the points and inserts the task in one transaction

## Files

| File | Role |
|------|------|
| `src/lib/actions/tasks.ts` | `createTask`, `beginTaskVerification`, `verifyTaskCompletion`, `skipTask` |
| `src/lib/tasks/queue.ts` | Loads the current queue task (SQL function `next_task`) |
| `src/lib/instagram/counts.ts` | Reads like and follower counts from Meta; tested by `npm test` |
| `src/lib/validation/instagram.ts` | Username check, post code from a link |
| `src/lib/constants/app.ts` | Point values and limits |
| `src/components/features/tasks/TaskQueue.tsx` | The current task and the popup |
| `src/components/features/tasks/TaskCard.tsx` | Start, Open Instagram, automatic check on return, Skip |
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
- One member at a time per post or profile, for 5 minutes at most
- A post or profile the user was already paid for is not offered again
- Tasks of banned owners are left out
- Only the current queue head can be opened/claimed
