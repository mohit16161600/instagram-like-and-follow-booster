import type { createClient } from '@/lib/supabase/server'

export type QueueTask = {
  id: string
  task_type: string
  instagram_link: string
  points_cost: number
  instagram_username: string | null
  queue_count: number
}

/** First task the signed-in user can still do (SQL function next_task, migration 004). */
export function fetchNextTask(supabase: Awaited<ReturnType<typeof createClient>>) {
  return supabase.rpc('next_task').maybeSingle<QueueTask>()
}
