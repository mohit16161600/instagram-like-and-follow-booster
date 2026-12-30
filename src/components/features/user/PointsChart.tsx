type PointsChartProps = {
  days: { key: string; label: string; points: number }[]
}

export default function PointsChart({ days }: PointsChartProps) {
  const total = days.reduce((sum, { points }) => sum + points, 0)
  const max = Math.max(...days.map(({ points }) => points), 1)

  return (
    <section className="card relative flex min-h-72 flex-col overflow-hidden p-6 sm:p-7">
      <h2 className="font-bold">Earned in the last {days.length} days</h2>
      <p className="display mt-3 text-5xl tabular-nums">{total}</p>

      {total === 0 ? (
        <>
          <p className="mt-4 max-w-xs leading-7 text-muted">Finish a task and your first bar shows up here.</p>
          <span aria-hidden className="coin absolute -right-8 -bottom-12 size-40 xl:-bottom-10 xl:size-64" />
          <span aria-hidden className="coin absolute right-40 bottom-6 size-16 xl:right-60 xl:bottom-14 xl:size-24" />
          <span aria-hidden className="coin absolute right-36 bottom-60 hidden size-12 xl:block" />
        </>
      ) : (
        <ol className="mt-6 flex min-h-40 flex-1 items-stretch gap-2 sm:gap-3">
          {days.map(({ key, label, points }, index) => (
            <li key={key} title={`${label}: ${points} points`} className="group flex flex-1 flex-col text-center">
              <div className="flex flex-1 flex-col justify-end border-b border-control">
                <span className={`pb-1.5 text-sm font-bold tabular-nums ${points ? '' : 'text-muted'}`}>{points}</span>
                {points > 0 && (
                  <span
                    className="mx-auto w-full max-w-9 origin-bottom animate-grow rounded-t-[4px] bg-[#d98500] transition-colors group-hover:bg-gold"
                    style={{ height: `${(points / max) * 75}%`, animationDelay: `${index * 60}ms` }}
                  />
                )}
              </div>
              <span className="pt-2 text-xs font-medium text-muted">{label}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
