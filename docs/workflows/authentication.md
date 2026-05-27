# Authentication Workflow

```
User                    Client UI              Server Action           Supabase Auth
  │                         │                        │                      │
  ├── Enter email ─────────►│                        │                      │
  │                         ├── sendOTP ────────────►│                      │
  │                         │                        ├── signInWithOtp ────►│
  │                         │                        │◄── email sent ───────│
  │◄── OTP email ───────────│                        │                      │
  ├── Enter code ──────────►│                        │                      │
  │                         ├── verifyOTP ──────────►│                      │
  │                         │                        ├── verifyOtp ────────►│
  │                         │                        │◄── session ──────────│
  │                         │◄── redirect /dashboard │                      │
  │                         │                        │                      │
  │   Subsequent requests ──┼── proxy refreshes session on every request ──►│
```

## Sign-up vs sign-in

Both `/login` and `/register` use the same OTP flow (`shouldCreateUser: true`). The register page is a UX entry point; Supabase creates the user if they don't exist.

## New user provisioning

1. Supabase Auth creates `auth.users` row
2. Trigger `handle_new_user()` inserts into `public.users` with 50 points
3. User lands on dashboard

## Sign-out

`signOutAction` clears session cookies and redirects to `/login`.
