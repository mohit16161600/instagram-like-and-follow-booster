# Point Exchange Workflow

Instagram tells apps how many likes or followers there are, never who they are. So a task is checked by count: the server reads it before the member acts and again after.

## Earn flow

```
1. User saves their Instagram username on /profile (nothing to connect)
2. /tasks-feed shows one task, the head of their queue (next_task)
3. Start → beginTaskVerification()
   - claim_task() reserves the post or profile for 5 minutes
   - the current like or follower count is stored as the baseline
4. Open Instagram → the user likes or follows
5. The user comes back to the page → verifyTaskCompletion() runs without a button
   - reads the count again, up to 3 times with 3 seconds in between
   - count went up: points credited, task budget reduced, next task
   - count did not go up: action rejected, popup "Not confirmed", next task
```

| What else can happen | Result |
|----------------------|--------|
| Someone else is on the same post or profile | They get another task; this one comes back later |
| The 5 minutes ran out | Popup; the user can press Start again with a new baseline |
| Meta does not answer | Nothing is recorded, the operator is alerted, the user can press Check again or skip |
| Post deleted, account renamed or count hidden | The task is closed for that user without points |

## Spend flow

```
1. User opens /create-task (needs 20 points and a saved username)
2. Follow: the link is built from their username. Like: they paste a link to their own post
3. createTask reads the count once, which proves it can be checked later
4. create_task() deducts 20 points and inserts the task in one transaction
5. The task goes from member to member until its points are used up
```

The username is locked while the user has active tasks, because likes are looked up under it.

## Known limits

- **It cannot tell who acted.** Another person liking the same post within those minutes counts as a success. Someone unliking in the same minutes can make a real like fail.
- **It cannot tell which account was used,** or notice a like that is taken back after the points were paid.
- **Accounts that want likes or followers must be Business or Creator accounts.** Meta does not return counts of personal accounts. Earning works from any account.
- **Meta's hourly limit** is about 200 calls for one token. A task takes two to four.

## Point balance integrity

| Scenario | Handling |
|----------|----------|
| Parallel task creation | `create_task` only charges when enough points are left |
| Two members start the same post | `task_claims.instagram_link` is unique, so one of them gets it |
| One member starts two tasks | `task_claims.user_id` is the primary key, so the older claim is dropped |
| Parallel verification | `complete_task` locks the task row and pays each user once |
| Two tasks for the same post | A user who was paid for one is not offered the other |
| Task fully consumed | `tasks.status = completed` |

Setup of the Meta token: `docs/deployment/environment.md`.
