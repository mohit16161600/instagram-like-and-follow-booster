import { NextResponse } from 'next/server'
import { isInstagramApiConfigured } from '@/lib/instagram/config'
import { getSystemHealth } from '@/lib/system/health'

export async function GET() {
  const health = await getSystemHealth()

  return NextResponse.json(
    {
      ok: health.ok,
      supabase: health.supabase,
      instagramApi: health.instagramApi,
      schema: health.schema,
      metaConfigured: isInstagramApiConfigured(),
    },
    { status: health.supabase.ok ? 200 : 502 },
  )
}
