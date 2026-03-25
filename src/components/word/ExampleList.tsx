export default function ExampleList({ examples }: { examples: string[] }) {
  if (!examples.length) return null
  return (
    <div className="mb-6">
      <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">📝 例句</h3>
      <ol className="space-y-2">
        {examples.map((ex, i) => (
          <li key={i} className="flex gap-2 text-sm">
            <span className="text-gray-400 shrink-0">{i + 1}.</span>
            <span className="text-gray-700 dark:text-gray-300">{ex}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
