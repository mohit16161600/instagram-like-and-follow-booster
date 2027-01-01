'use client'

import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, CircleAlert, X } from 'lucide-react'
import TaskCard, { type TaskMessage } from '@/components/features/tasks/TaskCard'
import type { QueueTask } from '@/lib/tasks/queue'

const SUCCESS_VISIBLE_MS = 6_000

type TaskQueueProps = {
  task: QueueTask | null
  username: string | null
  /** Shown when the queue is empty. */
  children: React.ReactNode
}

/** One task at a time. The popup lives here, because the card is replaced when the next task arrives. */
export default function TaskQueue({ task, username, children }: TaskQueueProps) {
  const [message, setMessage] = useState<TaskMessage | null>(null)

  // The member is down at the Verify button when the next task arrives, so show it from the top.
  const taskId = task?.id
  const shownTaskId = useRef(taskId)
  useEffect(() => {
    if (shownTaskId.current === taskId) return
    shownTaskId.current = taskId
    window.scrollTo({ top: 0 })
  }, [taskId])

  // Errors stay until they are closed or the member carries on.
  useEffect(() => {
    if (message?.kind !== 'success') return
    const timer = window.setTimeout(() => setMessage(null), SUCCESS_VISIBLE_MS)
    return () => window.clearTimeout(timer)
  }, [message])

  return (
    <>
      {task ? <TaskCard key={task.id} task={task} username={username} onMessage={setMessage} /> : children}

      {message && (
        <div
          role="alert"
          className={`notice fixed inset-x-4 top-20 z-50 mx-auto max-w-sm items-center font-semibold shadow-2xl shadow-black/60 ${message.kind === 'success' ? 'notice-success' : 'notice-error'}`}
        >
          {message.kind === 'success' ? (
            <CheckCircle2 className="size-5 shrink-0" aria-hidden />
          ) : (
            <CircleAlert className="size-5 shrink-0" aria-hidden />
          )}
          <p className="min-w-0 flex-1">{message.text}</p>
          <button
            type="button"
            onClick={() => setMessage(null)}
            aria-label="Close message"
            className="-m-2 cursor-pointer rounded-full p-2 hover:bg-white/10"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>
      )}
    </>
  )
}
