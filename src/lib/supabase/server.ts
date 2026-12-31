import { createServerClient } from '@supabase/ssr'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { cache } from 'react'

/** Server Supabase client — uses anon key + user session cookies (correct for auth OTP). */
export async function createClient() {
  const cookieStore = await cookies()

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !anonKey) {
    throw new Error('Database client is not configured')
  }

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          )
        } catch {
          // Called from a Server Component — middleware refreshes sessions.
        }
      },
    },
  })
}

/**
 * Signed-in user for pages that only read. Checks the token's signature here instead of
 * asking Supabase each time, so a signed-out token still reads until it expires.
 * Actions that write must use `auth.getUser()`.
 */
export const getSessionUser = cache(async () => {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  return data ? { id: data.claims.sub, email: data.claims.email } : null
})

/**
 * Bypasses RLS — the only client allowed to write. It carries no user session,
 * so callers must check the signed-in user and scope every query themselves.
 */
export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !serviceKey) {
    throw new Error('Database service key is not configured')
  }

  return createSupabaseClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
