/** Application-wide business constants — single source of truth. */

export const APP_NAME = 'InstaExchange'

/** The one public address. Fixed on purpose: canonical links must stay the same on every deployment. */
export const SITE_URL = 'https://insta.mohitkoli.in'
export const CONTACT_URL = 'https://mohitkoli.in/#contact'

export const POINTS = {
  /** Display only. The database gives the points: see supabase/migrations/005_starting_points_20.sql. */
  STARTING_BALANCE: 20,
  TASK_CREATE_COST: 20,
  REWARD_FOLLOW: 2,
  REWARD_LIKE: 1,
  MAX_ADMIN_ADJUST: 1_000_000,
} as const

export const TASK_TYPES = ['follow', 'like'] as const
export type TaskType = (typeof TASK_TYPES)[number]

export const ACTION_STATUS = ['approved', 'rejected'] as const
export type ActionStatus = (typeof ACTION_STATUS)[number]

export const TASK_STATUS = ['active', 'completed'] as const
export type TaskStatus = (typeof TASK_STATUS)[number]

export const USER_ROLES = ['user', 'admin'] as const
export type UserRole = (typeof USER_ROLES)[number]

export const OTP_COOLDOWN_SECONDS = 60
export const ADMIN_USER_LIST_LIMIT = 100

/** Paths that should be revalidated after mutating tasks or points. */
export const CACHE_PATHS = {
  DASHBOARD: '/dashboard',
  TASKS_FEED: '/tasks-feed',
  CREATE_TASK: '/create-task',
  PROFILE: '/profile',
  ADMIN: '/admin',
} as const
