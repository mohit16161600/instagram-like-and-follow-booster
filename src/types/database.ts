import type { ActionStatus, TaskStatus, TaskType, UserRole } from '@/lib/constants/app'

export type UserRecord = {
  id: string
  email: string
  instagram_username: string | null
  profile_link: string | null
  instagram_ig_user_id: string | null
  instagram_access_token: string | null
  instagram_token_expires_at: string | null
  instagram_connected_at: string | null
  points: number
  role: UserRole
  banned: boolean
  created_at: string
}

export type TaskRecord = {
  id: string
  user_id: string
  task_type: TaskType
  instagram_link: string
  instagram_media_id: string | null
  points_cost: number
  status: TaskStatus
  created_at: string
}

export type ActionRecord = {
  id: string
  task_id: string
  completed_by_user: string
  points_earned: number
  status: ActionStatus
  verification_input: string | null
  review_notes: string | null
  created_at: string
}
