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
  const { currentWord } = useWordStore()
  const setCurrentWord = useWordStore(s => s.setCurrentWord)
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

  const wordIsFav = currentWord?.id ? isFavorite(currentWord.id) : false
  const mastery = learningRecord?.mastery || 0

  // No word selected — show tips & quick actions
  if (!currentWord) {
    return (
      <aside className="w-64 border-l border-gray-200/80 dark:border-white/10 bg-white/50 dark:bg-[#16213e]/50 backdrop-blur-sm p-5 flex flex-col gap-5 shrink-0">
        <div className="space-y-4">
          <h3 className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">快捷操作</h3>
          <button
            onClick={() => startQuiz()}
            className="w-full py-3 bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white rounded-xl text-sm font-medium transition-all shadow-sm hover:shadow-md"
          >
            🧪 开始测验
          </button>
          {dueReviewCount > 0 && (
            <button
              onClick={() => startQuiz()}
              className="w-full py-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white rounded-xl text-sm font-medium transition-all shadow-sm hover:shadow-md"
            >
              📈 今日复习 ({dueReviewCount})
            </button>
          )}
        </div>

        <hr className="border-gray-100 dark:border-white/5" />

        <div className="space-y-3">
          <h3 className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">使用提示</h3>
          <div className="space-y-2">
            {[
              { icon: '🔍', text: '顶栏搜索框查询单词' },
              { icon: '📚', text: '首页点击推荐单词学习' },
              { icon: '⭐', text: '收藏单词方便复习' },
              { icon: '🧪', text: '测验检验学习成果' },
            ].map((tip, i) => (
              <div key={i} className="flex items-center gap-2.5 text-sm text-gray-500 dark:text-gray-400">
                <span className="text-base">{tip.icon}</span>
                <span>{tip.text}</span>
              </div>
            ))}
          </div>
        </div>
      </aside>
    )
  }

  return (
    <aside className="w-64 border-l border-gray-200/80 dark:border-white/10 bg-white/50 dark:bg-[#16213e]/50 backdrop-blur-sm p-5 flex flex-col gap-4 shrink-0 animate-slide-in-right">
      {/* Word Actions */}
      <div className="space-y-2.5">
        <button
          onClick={handleFavoriteToggle}
          className={`w-full py-2.5 rounded-xl text-sm font-medium transition-all ${
            wordIsFav
              ? 'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-500/30 hover:bg-amber-100 dark:hover:bg-amber-500/20'
              : 'bg-gray-50 dark:bg-white/5 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-white/10 hover:bg-gray-100 dark:hover:bg-white/10'
          }`}
        >
          {wordIsFav ? '⭐ 已收藏' : '☆ 收藏单词'}
        </button>
        <button
          onClick={handleStartLearning}
          className="w-full py-2.5 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white rounded-xl text-sm font-medium transition-all shadow-sm hover:shadow-md"
        >
          {learningRecord ? '✓ 已加入学习' : '📚 开始学习'}
        </button>
        <button
          onClick={() => setCurrentWord(null)}
          className="w-full py-2 text-sm text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
        >
          ← 返回首页
        </button>
      </div>

      <hr className="border-gray-100 dark:border-white/5" />

      {/* Mastery */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">掌握度</h3>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map(i => (
            <div
              key={i}
              className={`flex-1 h-2 rounded-full transition-colors ${
                i <= mastery ? 'bg-green-500' : 'bg-gray-200 dark:bg-white/10'
              }`}
            />
          ))}
        </div>
        <p className="text-xs text-gray-400 dark:text-gray-500">
          {mastery === 0 && '尚未开始学习'}
          {mastery === 1 && '刚开始接触'}
          {mastery === 2 && '有些印象'}
          {mastery === 3 && '基本掌握'}
          {mastery === 4 && '熟练掌握'}
          {mastery === 5 && '完全掌握 🎉'}
        </p>
        {learningRecord?.nextReviewAt && (
          <p className="text-xs text-gray-400 dark:text-gray-500">
            下次复习: {learningRecord.nextReviewAt}
          </p>
        )}
      </div>

      <hr className="border-gray-100 dark:border-white/5" />

      {/* Quiz & Review */}
      <div className="flex flex-col gap-2.5 mt-auto">
        <button
          onClick={() => startQuiz()}
          className="w-full py-3 bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white rounded-xl text-sm font-medium transition-all shadow-sm hover:shadow-md"
        >
          🧪 开始测验
        </button>
        {dueReviewCount > 0 && (
          <button
            onClick={() => startQuiz()}
            className="w-full py-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white rounded-xl text-sm font-medium transition-all shadow-sm hover:shadow-md"
          >
            📈 今日复习 ({dueReviewCount})
          </button>
        )}
      </div>
    </aside>
  )
}
