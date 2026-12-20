interface DeliveryPillProps {
  minutes: number
  className?: string
}

export function DeliveryPill({ minutes, className = '' }: DeliveryPillProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold
        bg-green-50 text-green-700 border border-green-200/80 delivery-ring ${className}`}
    >
      <span className="relative flex h-1.5 w-1.5">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-green-500" />
      </span>
      {minutes} min
    </span>
  )
}
