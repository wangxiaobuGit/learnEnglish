export default function StreakDisplay({ days }: { days: number }) {
  return (
    <div className="flex items-center gap-1 text-orange-500 text-sm font-medium">
      <span className="text-base">🔥</span>
      <span>连续{days}天</span>
    </div>
  )
}
