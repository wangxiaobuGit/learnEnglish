import { useState, useEffect } from 'react'
import { useWordStore } from '../../stores/useWordStore'
import { useFavoriteStore } from '../../stores/useFavoriteStore'
import { useQuizStore } from '../../stores/useQuizStore'
import { useStatsStore } from '../../stores/useStatsStore'
import { startLearningWord } from '../../services/learningService'
import { addExp, recordStudyActivity, incrementWordsLearned } from '../../services/gamificationService'
import { db } from '../../db'
import type { LearningRecord } from '../../types'

export default function RightPanel() {
  const [query, setQuery] = useState('')
  const { currentWord, isLoading, error, lookup } = useWordStore()
  const { isFavorite, addFavorite, removeFavorite } = useFavoriteStore()
  const startQuiz = useQuizStore(s => s.startQuiz)
  const { onStudyAction, updateDueCount, dueReviewCount } = useStatsStore()
  const [learningRecord, setLearningRecord] = useState<LearningRecord | null>(null)

  useEffect(() => {
    if (currentWord?.id) {
      db.learningRecords.where('wordId').equals(currentWord.id).first().then(r => setLearningRecord(r || null))
    } else {
      setLearningRecord(null)
    }
  }, [currentWord])

  const handleSearch = async () => {
    if (!query.trim()) return
    await lookup(query.trim())
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch()
  }

  const handleFavoriteToggle = async () => {
    if (!currentWord?.id) return
    if (isFavorite(currentWord.id)) {
      await removeFavorite(currentWord.id)
    } else {
      await addFavorite(currentWord.id)
    }
  }

  const handleStartLearning = async () => {
    if (!currentWord?.id) return
    const isNew = !(await db.learningRecords.where('wordId').equals(currentWord.id).first())
    await startLearningWord(currentWord.id)
    if (isNew) {
      await addExp('learn')
      await incrementWordsLearned()
    }
    await recordStudyActivity()
    await onStudyAction()
    await updateDueCount()
    const record = await db.learningRecords.where('wordId').equals(currentWord.id).first()
    setLearningRecord(record || null)
  }

  const handleStartQuiz = async () => {
    await startQuiz()
  }

  const wordIsFav = currentWord?.id ? isFavorite(currentWord.id) : false

  return (
    <aside className="w-72 border-l border-gray-200 dark:border-gray-700 bg-white dark:bg-[#16213e] p-4 flex flex-col gap-4 shrink-0">
      {/* Search */}
      <div>
        <label className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1 block">查询单词</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="输入英文单词..."
            className="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={handleSearch}
            disabled={isLoading}
            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
          >
            {isLoading ? '...' : '查询'}
          </button>
        </div>
        {error && <p className="text-sm text-red-500 mt-1">{error}</p>}
      </div>

      {/* Actions for current word */}
      {currentWord && (
        <div className="flex flex-col gap-2">
          <button
            onClick={handleFavoriteToggle}
            className={`w-full py-2 rounded-lg text-sm font-medium transition-colors ${
              wordIsFav
                ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 hover:bg-yellow-200 dark:hover:bg-yellow-900/50'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            {wordIsFav ? '⭐ 已收藏' : '☆ 收藏单词'}
          </button>
          <button
            onClick={handleStartLearning}
            className="w-full py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg text-sm font-medium transition-colors"
          >
            📚 开始学习
          </button>
        </div>
      )}

      <hr className="border-gray-200 dark:border-gray-700" />

      {/* Mastery display */}
      {currentWord && (
        <div className="text-sm text-gray-600 dark:text-gray-400">
          <p>掌握度: {'★'.repeat(learningRecord?.mastery || 0)}{'☆'.repeat(5 - (learningRecord?.mastery || 0))}</p>
          <p className="mt-1">下次复习: {learningRecord?.nextReviewAt || '未开始学习'}</p>
        </div>
      )}

      <hr className="border-gray-200 dark:border-gray-700" />

      {/* Quiz & Review */}
      <div className="flex flex-col gap-2 mt-auto">
        <button
          onClick={handleStartQuiz}
          className="w-full py-3 bg-purple-500 hover:bg-purple-600 text-white rounded-lg text-sm font-medium transition-colors"
        >
          🧪 开始测验
        </button>
        <button
          onClick={handleStartQuiz}
          className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-sm font-medium transition-colors"
        >
          📈 今日复习 ({dueReviewCount})
        </button>
      </div>
    </aside>
  )
}
