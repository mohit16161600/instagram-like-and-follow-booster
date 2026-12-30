import { type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/proxy'

export async function proxy(request: NextRequest) {
  return await updateSession(request)
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, robots.txt, sitemap.xml
     * - guides, privacy (public pages, the same for everyone)
     * The home page is left out too: `.+` needs at least one character after the slash.
     * New routes go through the proxy unless they are added here.
     */
    '/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|guides|privacy|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).+)',
  ],
}
