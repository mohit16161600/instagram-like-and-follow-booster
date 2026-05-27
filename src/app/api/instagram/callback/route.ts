import { NextResponse } from 'next/server'
import { reportProjectIssue } from '@/lib/alerts/report'
import { parseOAuthState } from '@/lib/instagram/config'
import { saveInstagramConnectionFromOAuth } from '@/lib/actions/instagram'
import { ROUTES } from '@/lib/constants/routes'

export async function GET(request: Request) {
  const url = new URL(request.url)
  const code = url.searchParams.get('code')
  const state = url.searchParams.get('state')
  const oauthError = url.searchParams.get('error_description') ?? url.searchParams.get('error')

  const redirectBase = `${url.origin}${ROUTES.PROFILE}`

  if (oauthError) {
    reportProjectIssue({
      severity: 'warning',
      category: 'api',
      action: 'instagram/callback',
      detail: oauthError,
      userMessage: 'Instagram connection failed.',
    })
    return NextResponse.redirect(`${redirectBase}?instagram=error&message=${encodeURIComponent(oauthError)}`)
  }

  if (!code || !state) {
    reportProjectIssue({
      severity: 'warning',
      category: 'api',
      action: 'instagram/callback',
      detail: 'Missing authorization code or state parameter.',
    })
    return NextResponse.redirect(`${redirectBase}?instagram=error&message=Missing+authorization+code`)
  }

  const parsed = parseOAuthState(state)
  if (!parsed) {
    reportProjectIssue({
      severity: 'error',
      category: 'api',
      action: 'instagram/callback',
      detail: 'Invalid OAuth state — possible tampering or expired session.',
    })
    return NextResponse.redirect(`${redirectBase}?instagram=error&message=Invalid+OAuth+state`)
  }

  try {
    await saveInstagramConnectionFromOAuth(code, parsed.userId)
    return NextResponse.redirect(`${redirectBase}?instagram=connected`)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Instagram connection failed'
    reportProjectIssue({
      severity: 'error',
      category: 'instagram',
      action: 'oauth-save',
      userId: parsed.userId,
      detail: message,
      error,
      userMessage: 'Instagram connection failed.',
    })
    return NextResponse.redirect(`${redirectBase}?instagram=error&message=${encodeURIComponent(message)}`)
  }
}
