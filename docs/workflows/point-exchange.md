# Point Exchange Workflow

## Earn flow (API-verified)

```
1. User connects Instagram (Business/Creator + Facebook Page) on Profile
   - OAuth stores instagram_ig_user_id + access token
2. User opens /tasks-feed → sees current task
3. Clicks "Start verification" → beginTaskVerification()
   - Like tasks: server returns a unique comment code to post on the target
   - Follow tasks: user opens the target profile on Instagram
4. User completes the real action on Instagram:
   - Follow: follow the task owner's profile
   - Like: like the post AND comment the unique code on that post
5. User clicks "Verify completion" → verifyTaskCompletion()
   - Follow: Meta Graph API scans task owner's followers for completer's IG user ID
   - Like: Meta Graph API scans post comments for the unique code from completer
6. Server validates:
   - Both parties have connected Instagram
   - User not banned, not task owner, no prior attempt
   - API confirms the action (no timers, no manual proof text)
7. On success: action approved, points credited, task budget reduced
8. Action not found: action rejected, task locked for that user (no retry)
9. Meta/API error: nothing is recorded; the user can retry or skip
```

## Spend flow

```
1. User opens /create-task (needs ≥ 20 points + connected Instagram)
2. Selects follow or like + Instagram URL (must match connected account for likes)
3. createTask validates URL and resolves instagram_media_id for like tasks
4. create_task() deducts 20 points and inserts the task in one transaction
5. The task starts active with points_cost = 20
6. Redirect to /dashboard?created=1
7. Other users see the task in their feed
```

## Rejection flow

```
1. User claims without completing the action on Instagram
2. API verification fails (not in followers / comment not found)
3. Action upserted with status = rejected, points_earned = 0
4. User cannot retry same task (filtered from queue)
5. /tasks-feed?result=locked shows the outcome above the next task
```

## Point balance integrity

| Scenario | Handling |
|----------|----------|
| Parallel task creation | `create_task` only charges when enough points are left |
| Task insert failure | Transaction rolls back, no points charged |
| Parallel verification | `complete_task` locks the task row and pays each user once |
| Verification failure | No points credited; attempt locked |
| Task fully consumed | `tasks.status = completed` |

## Meta app requirements

- `META_APP_ID` and `META_APP_SECRET` must be set
- Redirect URI: `{NEXT_PUBLIC_APP_URL}/api/instagram/callback`
- Instagram Graph API product enabled on the Meta app
- Users need Instagram Business or Creator accounts linked to a Facebook Page
