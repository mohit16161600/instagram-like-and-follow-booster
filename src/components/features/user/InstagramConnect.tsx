'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Instagram, Loader2 } from 'lucide-react'
import ExchangeLoop from '@/components/layout/ExchangeLoop'
import { getInstagramConnectUrl, disconnectInstagram } from '@/lib/actions/instagram'
import { formatDate } from '@/lib/format'

type InstagramConnectProps = {
  connected: boolean
  username: string | null
  connectedAt: string | null
}

export default function InstagramConnect({ connected, username, connectedAt }: InstagramConnectProps) {
  const router = useRouter()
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
      router.refresh()
    }
    setLoading(false)
  }

  return (
    <section className={`relative overflow-hidden rounded-3xl p-6 sm:p-9 ${connected ? 'sunset' : 'border border-line bg-surface'}`}>
      <ExchangeLoop
        className={`absolute -top-20 -right-36 size-72 sm:-top-32 sm:-right-44 sm:size-96 ${connected ? 'text-night/15' : 'text-line'}`}
        strokeWidth={14}
      />
      <div className="relative">
        <span
          className={`flex size-16 items-center justify-center rounded-full ${connected ? 'bg-night text-gold' : 'sunset'}`}
        >
          <Instagram className="size-8" aria-hidden />
        </span>
        <h2 className="display mt-6 text-3xl wrap-anywhere sm:text-4xl">
          {connected ? `@${username}` : 'Connect your Instagram'}
        </h2>
        <p className={`mt-3 max-w-lg leading-7 ${connected ? 'font-medium' : 'text-muted'}`}>
          {connected
            ? `Connected${connectedAt ? ` since ${formatDate(connectedAt)}` : ''}`
            : 'You need this to earn points and create tasks. It works with a Business or Creator account that is linked to a Facebook Page.'}
        </p>
        <button
          type="button"
          onClick={connected ? handleDisconnect : handleConnect}
          disabled={loading}
          className={`btn mt-7 ${connected ? 'btn-night' : 'btn-primary btn-lg max-sm:w-full'}`}
        >
          {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
          {connected ? 'Disconnect' : 'Connect Instagram'}
        </button>

        {message && (
          <p role="alert" className="notice notice-error mt-5">
            {message}
          </p>
        )}
      </div>
    </section>
  )
}
