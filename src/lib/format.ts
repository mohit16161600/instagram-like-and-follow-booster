/** Fixed locale and time zone, so server and browser always render the same text. */
export function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  })
}

/** Calendar day in India, as YYYY-MM-DD. */
export function dayKey(value: string | Date) {
  return new Date(value).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
}

/** The last `count` days in India, oldest first, today included. */
export function lastDays(count: number) {
  const now = Date.now()
  return Array.from({ length: count }, (_, i) => {
    const date = new Date(now - (count - 1 - i) * 86_400_000)
    return { key: dayKey(date), label: date.toLocaleDateString('en-IN', { weekday: 'short', timeZone: 'Asia/Kolkata' }) }
  })
}
