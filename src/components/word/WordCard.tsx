import type { Word } from '../../types'

export default function WordCard({ word }: { word: Word }) {
  return (
    <div className="mb-6">
      <h2 className="text-3xl font-bold">{word.word}</h2>
      {word.phonetic && (
        <p className="text-gray-500 dark:text-gray-400 mt-1">{word.phonetic}</p>
      )}
      <div className="mt-4 space-y-2">
        {word.definitionCn && (
          <div className="flex items-start gap-2">
            <span className="text-xs bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-1.5 py-0.5 rounded font-medium shrink-0">中</span>
            <p>{word.definitionCn}</p>
          </div>
        )}
        {word.definitionEn && (
          <div className="flex items-start gap-2">
            <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-1.5 py-0.5 rounded font-medium shrink-0">EN</span>
            <p className="text-gray-700 dark:text-gray-300">{word.definitionEn}</p>
          </div>
        )}
      </div>
    </div>
  )
}
