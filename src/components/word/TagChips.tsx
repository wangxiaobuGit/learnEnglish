interface TagChipsProps {
  label: string
  icon: string
  items: string[]
  color: 'blue' | 'green' | 'red'
}

const colorMap = {
  blue: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300',
  green: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300',
  red: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300',
}

export default function TagChips({ label, icon, items, color }: TagChipsProps) {
  if (!items.length) return null
  return (
    <div className="mb-4">
      <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">{icon} {label}</h3>
      <div className="flex flex-wrap gap-2">
        {items.map((item, i) => (
          <span key={i} className={`px-2 py-1 rounded-full text-xs font-medium ${colorMap[color]}`}>
            {item}
          </span>
        ))}
      </div>
    </div>
  )
}
