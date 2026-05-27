'use client'

import { useState } from 'react'
import { Instagram, Link2, Loader2, Unlink } from 'lucide-react'
import { getInstagramConnectUrl, disconnectInstagram } from '@/lib/actions/instagram'

type InstagramConnectProps = {
  connected: boolean
  username: string | null
  connectedAt: string | null
}

export default function InstagramConnect({ connected, username, connectedAt }: InstagramConnectProps) {
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  async function handleConnect() {
    setLoading(true)
    setMessage('')
    const result = await getInstagramConnectUrl()
    if (result.error || !result.url) {
      setMessage(result.error ?? 'Could not connect Instagram. Please try again later.')
      setLoading(false)
      return
    }
    window.location.href = result.url
  }

  async function handleDisconnect() {
    setLoading(true)
    setMessage('')
    const result = await disconnectInstagram()
    if (result.error) {
      setMessage(result.error)
    } else {
      setMessage('Instagram disconnected. Reconnect to earn or create verified tasks.')
      window.location.reload()
    }
    setLoading(false)
  }

  return (
    <div className="rounded-[2rem] border border-violet-200 bg-violet-50/80 p-6">
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-600 text-white">
          <Instagram className="h-6 w-6" />
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-slate-950">Instagram verification (required)</h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Connect a Business or Creator Instagram account linked to a Facebook Page. We use Meta&apos;s Graph API to
            confirm real follows and comment proofs — not timers.
          </p>

          {connected ? (
            <div className="mt-4 rounded-2xl border border-emerald-200 bg-white p-4">
              <p className="text-sm font-semibold text-emerald-800">Connected as @{username}</p>
              {connectedAt && (
                <p className="mt-1 text-xs text-slate-500">
                  Since {new Date(connectedAt).toLocaleDateString()}
                </p>
              )}
            </div>
          ) : (
            <div className="mt-4 rounded-2xl border border-amber-200 bg-white p-4 text-sm text-amber-900">
              Not connected — you cannot earn points or create verifiable tasks until this is set up.
            </div>
          )}

          <div className="mt-4 flex flex-wrap gap-3">
            {!connected ? (
              <button
                type="button"
                onClick={handleConnect}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-full bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-60"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Link2 className="h-4 w-4" />}
                Connect Instagram
              </button>
            ) : (
              <button
                type="button"
                onClick={handleDisconnect}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Unlink className="h-4 w-4" />}
                Disconnect
              </button>
            )}
          </div>

          {message && <p className="mt-3 text-sm text-rose-600">{message}</p>}
        </div>
      </div>
    </div>
  )
}
