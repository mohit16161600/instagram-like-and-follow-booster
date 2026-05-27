export type TaskActionSummary = {
  completed_by_user: string
  status: string | null
  points_earned: number | null
  review_notes: string | null
  verification_input: string | null
}

export type TaskFeedRecord = {
  id: string
  task_type: string
  instagram_link: string
  points_cost: number
  user_id: string
  status: string
  actions: TaskActionSummary[]
}

export type TaskCardData = {
  id: string
  task_type: string
  instagram_link: string
  points_cost: number
  users: {
    instagram_username: string | null
  } | null
}

export type TaskCardProps = {
  task: TaskCardData
  queueCount: number
  previousAttempt: TaskActionSummary | null
}
