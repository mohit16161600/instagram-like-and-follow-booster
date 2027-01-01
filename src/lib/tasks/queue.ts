import type { createClient } from '@/lib/supabase/server'

export type QueueTask = {
  id: string
  task_type: string
  instagram_link: string
  points_cost: number
  instagram_username: string
  queue_count: number
}

/** What every task action answers. `error` is text for the member; `restart` means their time ran out. */
export type TaskResult = { success?: true; reward?: number; error?: string; restart?: true }

/** First task the signed-in user can do right now (SQL function next_task, migration 006). */
export function fetchNextTask(supabase: Awaited<ReturnType<typeof createClient>>) {
  return supabase.rpc('next_task').maybeSingle<QueueTask>()
}
