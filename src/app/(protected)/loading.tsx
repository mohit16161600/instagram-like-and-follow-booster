/** Shown the moment a link is pressed, while the page reads its data. */
export default function Loading() {
  return (
    <div role="status" className="animate-pulse space-y-6">
      <span className="sr-only">Loading</span>
      <div className="h-12 w-64 max-w-full rounded-2xl bg-raised" />
      <div className="h-6 w-80 max-w-full rounded-full bg-raised" />
      <div className="h-72 rounded-3xl bg-raised" />
      <div className="h-48 rounded-3xl bg-raised" />
    </div>
  )
}
