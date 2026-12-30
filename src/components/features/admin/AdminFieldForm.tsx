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
  /** Set for one-click actions such as ban; the button then always shows. */
  hiddenFields?: Record<string, string>
  children?: React.ReactNode
}

export default function AdminFieldForm({
  userId,
  action,
  buttonLabel = 'Save',
  buttonClassName = 'btn-primary',
  hiddenFields,
  children,
}: AdminFieldFormProps) {
  const router = useRouter()
  const [error, setError] = useState('')
  const [isSaved, setIsSaved] = useState(false)
  const [isDirty, setIsDirty] = useState(false)
  const [isPending, startTransition] = useTransition()
  const showButton = isDirty || Boolean(hiddenFields)

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)

    startTransition(async () => {
      const result = await updateUserSettings(formData)
      if (result?.error) {
        setError(result.error)
        return
      }
      setError('')
      setIsDirty(false)
      setIsSaved(true)
      router.refresh()
    })
  }

  return (
    <form
      onSubmit={handleSubmit}
      onInput={() => {
        setIsDirty(true)
        setIsSaved(false)
      }}
    >
      <input type="hidden" name="user_id" value={userId} />
      <input type="hidden" name="action" value={action} />
      {Object.entries(hiddenFields ?? {}).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <div className="flex items-center gap-2">
        {children}
        {showButton ? (
          <button type="submit" disabled={isPending} className={`btn btn-sm ${buttonClassName}`}>
            {isPending && <Loader2 className="size-3 animate-spin" aria-hidden />}
            {buttonLabel}
          </button>
        ) : (
          isSaved && (
            <span role="status" className="text-xs font-medium text-gold">
              Saved
            </span>
          )
        )}
      </div>
      {error && (
        <p role="alert" className="mt-1 max-w-56 text-xs whitespace-normal text-rose">
          {error}
        </p>
      )}
    </form>
  )
}
