interface TagChipsProps {
  label: string
  icon: string
  items: string[]
  color: 'blue' | 'green' | 'red'
}

const colorMap = {
  blue: 'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-100 dark:border-blue-500/20',
  green: 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-500/20',
  red: 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-100 dark:border-rose-500/20',
}

export default function TagChips({ label, icon, items, color }: TagChipsProps) {
  if (!items.length) return null
  return (
    <div className="mb-4">
      <h3 className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-3">
        {icon} {label}
      </h3>
      <div className="flex flex-wrap gap-2">
        {items.map((item, i) => (
          <span key={i} className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${colorMap[color]} transition-colors`}>
            {item}
          </span>
        ))}
      </div>
    </div>
  )
}
