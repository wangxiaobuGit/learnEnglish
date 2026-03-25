import type { Word } from '../../types'

export default function WordCard({ word }: { word: Word }) {
  return (
    <div className="bg-white dark:bg-white/5 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-white/10 mb-6">
      <div className="flex items-center gap-3">
        <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100">{word.word}</h2>
        {word.levelLabel && (
          <span className="text-xs px-2 py-1 rounded-lg bg-blue-50 dark:bg-blue-500/10 text-blue-500 dark:text-blue-400 font-medium">{word.levelLabel}</span>
        )}
      </div>
      {word.phonetic && (
        <p className="text-gray-400 dark:text-gray-500 mt-1 text-sm">{word.phonetic}</p>
      )}
      <div className="mt-5 space-y-3">
        {word.definitionCn && (
          <div className="flex items-start gap-3">
            <span className="text-xs bg-red-50 dark:bg-red-500/10 text-red-500 dark:text-red-400 px-2 py-1 rounded-lg font-medium shrink-0 mt-0.5">中文</span>
            <p className="text-gray-700 dark:text-gray-200 leading-relaxed">{word.definitionCn}</p>
          </div>
        )}
        {word.definitionEn && (
          <div className="flex items-start gap-3">
            <span className="text-xs bg-blue-50 dark:bg-blue-500/10 text-blue-500 dark:text-blue-400 px-2 py-1 rounded-lg font-medium shrink-0 mt-0.5">EN</span>
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{word.definitionEn}</p>
          </div>
        )}
      </div>
    </div>
  )
}
