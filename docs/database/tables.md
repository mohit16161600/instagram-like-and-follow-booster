# Database Tables

## Entity relationship

```
auth.users (Supabase Auth)
    │
    └── users (public) ──┬── tasks ──── actions
                         │
                         └── actions (as completed_by_user)
```

## `users`

| Column | Type | Purpose |
|--------|------|---------|
| `id` | UUID PK | Matches `auth.users.id` |
| `email` | TEXT | Display and admin management |
| `instagram_username` | TEXT | Shown on task cards |
| `profile_link` | TEXT | User's Instagram profile URL |
| `points` | INTEGER | Spendable balance (default 20) |
| `role` | TEXT | `user` or `admin` |
| `banned` | BOOLEAN | Blocks task creation when true |
| `created_at` | TIMESTAMPTZ | Account creation |

**Used by:** Dashboard, profile, task feed, admin console, all server actions touching balances.

**Trigger:** `handle_new_user()` inserts a row with 20 points (the column default) on auth signup.

## `tasks`

| Column | Type | Purpose |
|--------|------|---------|
| `id` | UUID PK | Task identifier |
| `user_id` | UUID FK → users | Task creator |
| `task_type` | TEXT | `follow` or `like` |
| `instagram_link` | TEXT | Target profile or post URL |
| `points_cost` | INTEGER | Remaining budget (starts at 20) |
| `status` | TEXT | `active` or `completed` |
| `created_at` | TIMESTAMPTZ | Queue ordering (FIFO) |

**Used by:** Tasks feed (earn), create-task (spend), dashboard stats.

**Lifecycle:** Created at 20 points → decremented as users complete → `completed` when cost hits 0.

## `actions`

| Column | Type | Purpose |
|--------|------|---------|
| `id` | UUID PK | Action identifier |
| `task_id` | UUID FK → tasks | Which task was attempted |
| `completed_by_user` | UUID FK → users | Who completed it |
| `points_earned` | INTEGER | 0 (rejected), 1, or 2 |
| `status` | TEXT | `approved` or `rejected` |
| `verification_input` | TEXT | Count before and after, when approved |
| `review_notes` | TEXT | Why it was approved or rejected |
| `created_at` | TIMESTAMPTZ | When attempt was recorded |

**Unique constraint:** `(task_id, completed_by_user)` — one attempt per user per task.

**Used by:** Task completion flow, dashboard completed count, admin analytics.

## `task_claims`

Who is doing a task right now. Server only: browser roles cannot read it.

| Column | Type | Purpose |
|--------|------|---------|
| `user_id` | UUID PK → users | One claim per member |
| `task_id` | UUID FK → tasks | The task they started |
| `instagram_link` | TEXT UNIQUE | One member per post or profile |
| `baseline` | INTEGER | Like or follower count before they acted |
| `expires_at` | TIMESTAMPTZ | Five minutes after Start |
