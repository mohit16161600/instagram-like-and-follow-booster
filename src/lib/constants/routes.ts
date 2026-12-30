/** Route prefixes used by the auth proxy and navigation. */

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  PROFILE: '/profile',
  TASKS_FEED: '/tasks-feed',
  CREATE_TASK: '/create-task',
  ADMIN: '/admin',
  HEALTH: '/api/health',
  GUIDES: '/guides',
  PRIVACY: '/privacy',
} as const

export const PROTECTED_ROUTE_PREFIXES = [
  ROUTES.DASHBOARD,
  ROUTES.PROFILE,
  ROUTES.CREATE_TASK,
  ROUTES.TASKS_FEED,
  ROUTES.ADMIN,
] as const

export const AUTH_ROUTE_PREFIXES = [ROUTES.LOGIN, ROUTES.REGISTER] as const

export function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_ROUTE_PREFIXES.some((prefix) => pathname.startsWith(prefix))
}

export function isAuthRoute(pathname: string): boolean {
  return AUTH_ROUTE_PREFIXES.some((prefix) => pathname.startsWith(prefix))
}
