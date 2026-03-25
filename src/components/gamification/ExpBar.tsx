import { expForLevel } from '../../services/gamificationService'

export default function ExpBar({ exp, level }: { exp: number; level: number }) {
  const currentLevelExp = expForLevel(level)
  const nextLevelExp = expForLevel(level + 1)
  const progress = nextLevelExp > currentLevelExp
    ? ((exp - currentLevelExp) / (nextLevelExp - currentLevelExp)) * 100
    : 100

  return (
    <div className="flex items-center gap-2">
      <div className="w-24 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-500 rounded-full transition-all duration-300"
          style={{ width: `${Math.min(100, progress)}%` }}
        />
      </div>
      <span className="text-xs text-gray-500 dark:text-gray-400">{exp} EXP</span>
    </div>
  )
}
