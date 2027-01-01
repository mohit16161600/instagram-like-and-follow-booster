import { isInstagramApiConfigured } from '@/lib/instagram/counts'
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
    : { ok: false, message: 'INSTAGRAM_ACCESS_TOKEN or INSTAGRAM_ACCOUNT_ID is missing' }

  let supabase: HealthCheck = { ok: false, message: 'Not checked' }
  let schema: HealthCheck = { ok: false, message: 'Not checked' }

  try {
    const client = createServiceClient()
    const { error: usersError } = await client.from('users').select('id').limit(1)

    if (usersError) {
      supabase = { ok: false, message: usersError.message }
    } else {
      supabase = { ok: true, message: 'Database reachable (users table)' }
    }

    // The newest table, so this fails until every migration has run.
    const { error: schemaError } = await client.from('task_claims').select('user_id').limit(1)

    schema = schemaError
      ? { ok: false, message: `Run migration 006_count_verification.sql: ${schemaError.message}` }
      : { ok: true, message: 'All migrations applied' }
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
