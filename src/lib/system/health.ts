import { isInstagramApiConfigured } from '@/lib/instagram/config'
import { createServiceClient } from '@/lib/supabase/server'

export type HealthCheck = {
  ok: boolean
  message: string
}

export type SystemHealth = {
  supabase: HealthCheck
  instagramApi: HealthCheck
  schema: HealthCheck
  ok: boolean
}

export async function getSystemHealth(): Promise<SystemHealth> {
  const instagramApi: HealthCheck = isInstagramApiConfigured()
    ? { ok: true, message: 'Configured' }
    : { ok: false, message: 'Not configured' }

  let supabase: HealthCheck = { ok: false, message: 'Not checked' }
  let schema: HealthCheck = { ok: false, message: 'Not checked' }

  try {
    const client = await createServiceClient()
    const { error: usersError } = await client.from('users').select('id').limit(1)

    if (usersError) {
      supabase = { ok: false, message: usersError.message }
    } else {
      supabase = { ok: true, message: 'Database reachable (users table)' }
    }

    const { error: schemaError } = await client
      .from('users')
      .select('instagram_ig_user_id, instagram_access_token')
      .limit(1)

    if (schemaError) {
      schema = {
        ok: false,
        message: `Schema check failed: ${schemaError.message}`,
      }
    } else {
      schema = { ok: true, message: 'Instagram OAuth columns present' }
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    supabase = { ok: false, message }
    schema = { ok: false, message: 'Could not verify schema' }
  }

  return {
    supabase,
    instagramApi,
    schema,
    ok: supabase.ok && schema.ok,
  }
}
