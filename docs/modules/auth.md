# Auth Module

## Purpose

Passwordless authentication via email OTP. Sessions are cookie-based and refreshed on every request by the auth proxy.

## Files

| File | Role |
|------|------|
| `src/lib/actions/auth.ts` | `sendOTP`, `verifyOTP` |
| `src/lib/actions/session.ts` | `signOutAction` |
| `src/lib/supabase/proxy.ts` | Session refresh + route guards |
| `src/proxy.ts` | Next.js proxy entry point |
| `src/components/features/auth/AuthOtpForm.tsx` | Shared login/register UI |

## Workflow

1. User enters email → `sendOTP` calls `supabase.auth.signInWithOtp`
2. User enters code → `verifyOTP` calls `supabase.auth.verifyOtp`
3. On success → redirect to `/dashboard`
4. Proxy redirects authenticated users away from `/login` and `/register`

## Configuration

- `NEXT_PUBLIC_APP_URL` — OTP redirect URL (defaults to localhost)
- Supabase Auth → enable Email provider + OTP template

## Security notes

- 60-second client cooldown between OTP sends
- Protected routes redirect to `/login` when session is missing
- Admin routes require additional role check
