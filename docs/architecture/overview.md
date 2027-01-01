# Architecture Overview

## Purpose

InstaExchange is a point-based Instagram engagement exchange. Users complete tasks for others to earn points, then spend points to request followers or likes on their own content.

## High-level diagram

```
┌─────────────┐     HTTPS      ┌──────────────────┐     SQL/Auth    ┌─────────────┐
│   Browser   │ ◄────────────► │  Next.js (App)   │ ◄─────────────► │  Supabase   │
│  React UI   │                │  Server Actions  │                 │  Postgres   │
└─────────────┘                │  Route Handlers  │                 │  Auth (OTP) │
                               │  Proxy (auth)    │                 └─────────────┘
                               └──────────────────┘
```

## Layers

| Layer | Location | Responsibility |
|-------|----------|----------------|
| **Routes** | `src/app/` | Pages, layouts, API route handlers |
| **Components** | `src/components/` | UI — layout shells and feature widgets |
| **Server actions** | `src/lib/actions/` | Mutations, auth, business logic |
| **Domain logic** | `src/lib/validation/` | Instagram URL/username validation |
| **Constants** | `src/lib/constants/` | Points, routes, cache paths |
| **Data access** | `src/lib/supabase/` | Session, service-role and proxy Supabase clients |
| **Types** | `src/types/` | Shared TypeScript interfaces |
| **Schema** | `supabase/migrations/` | Postgres DDL and RLS policies |

## Authentication model

- **OTP email** via Supabase Auth (`signInWithOtp` / `verifyOtp`)
- **Session cookies** managed by `@supabase/ssr`
- **Proxy** (`src/proxy.ts`) refreshes sessions and enforces route guards
- **Admin routes** require `users.role = 'admin'` (checked in proxy + layout)

## Authorization model

The anon key can only read: users see their own row, admins see all, and nobody can read Instagram tokens (migrations `002` and `004`). Every write goes through a server action that checks the signed-in user and then uses `SUPABASE_SERVICE_ROLE_KEY`.

## Key business rules

| Rule | Value |
|------|-------|
| Starting balance | 20 points (on signup trigger) |
| Task creation cost | 20 points |
| Follow reward | 2 points |
| Like reward | 1 point |
| Task queue | FIFO — one task at a time per user |

## What this project is NOT

This is not an inventory, marketplace, Shopify, or courier platform. Documentation describes only modules that exist in this codebase.
