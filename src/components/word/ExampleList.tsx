export default function ExampleList({ examples }: { examples: string[] }) {
  if (!examples.length) return null
  return (
    <div className="bg-white dark:bg-white/5 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-white/10 mb-6">
      <h3 className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-4">📝 例句</h3>
      <ol className="space-y-3">
        {examples.map((ex, i) => (
          <li key={i} className="flex gap-3 text-sm">
            <span className="text-gray-300 dark:text-gray-600 shrink-0 font-mono text-xs mt-0.5">{i + 1}</span>
            <span className="text-gray-600 dark:text-gray-300 leading-relaxed">{ex}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
