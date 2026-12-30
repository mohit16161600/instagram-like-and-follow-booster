'use client'

import { useSyncExternalStore, type ReactNode } from 'react'

const neverChanges = () => () => {}
// Supabase keeps the session in sb-<project>-auth-token, split into .0, .1 when it is long.
const hasSession = () => /(^|; )sb-[^=]+-auth-token(\.\d+)?=/.test(document.cookie)

/** Only picks which buttons to show. Access is checked by the proxy and by each page. */
export default function AuthSwitch({ guest, member }: { guest: ReactNode; member: ReactNode }) {
  return useSyncExternalStore(neverChanges, hasSession, () => false) ? member : guest
}
