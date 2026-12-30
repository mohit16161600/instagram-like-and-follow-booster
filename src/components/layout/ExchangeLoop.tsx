/** Brand artwork: two arrows chasing each other in a circle. */
export default function ExchangeLoop({ className = '', strokeWidth = 5 }: { className?: string; strokeWidth?: number }) {
  const arrow = 'M17.3 69.9A88 88 0 0 1 182.7 69.9M189 53l-6.300 16.900L167 61'

  return (
    <svg
      viewBox="0 0 200 200"
      aria-hidden
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d={arrow} />
      <path d={arrow} transform="rotate(180 100 100)" />
    </svg>
  )
}
