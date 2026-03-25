export default function LevelBadge({ level }: { level: number }) {
  return (
    <div className="flex items-center gap-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full text-sm font-medium">
      <span>Lv.{level}</span>
    </div>
  )
}
