'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { updateUserSettings } from '@/lib/actions/admin'

type AdminFieldFormProps = {
  userId: string
  action: string
  buttonLabel?: string
  buttonClassName?: string
  hiddenFields?: Record<string, string>
  children: React.ReactNode
}

export default function AdminFieldForm({
  userId,
  action,
  buttonLabel = 'Update',
  buttonClassName = 'inline-flex items-center gap-1 text-left text-xs font-semibold text-cyan-300 transition hover:text-cyan-200 disabled:opacity-60',
  hiddenFields = {},
  children,
}: AdminFieldFormProps) {
  const router = useRouter()
  const [message, setMessage] = useState('')
  const [isSuccess, setIsSuccess] = useState(false)
  const [isPending, startTransition] = useTransition()

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)

    startTransition(async () => {
      const result = await updateUserSettings(formData)
      if (result?.error) {
        setIsSuccess(false)
        setMessage(result.error)
        return
      }
      setIsSuccess(true)
      setMessage('Saved')
      router.refresh()
    })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-1">
      <input type="hidden" name="user_id" value={userId} />
      <input type="hidden" name="action" value={action} />
      {Object.entries(hiddenFields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      {children}
      <button
        type="submit"
        disabled={isPending}
        className={buttonClassName}
      >
        {isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : null}
        {buttonLabel}
      </button>
      {message ? (
        <p className={`text-xs ${isSuccess ? 'text-emerald-300' : 'text-rose-300'}`}>{message}</p>
      ) : null}
    </form>
  )
}
