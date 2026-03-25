import { useEffect, useState } from 'react'
import { db } from '../../db'
import { useSessionStore } from '../../stores/useSessionStore'
import { useStatsStore } from '../../stores/useStatsStore'
import { WORD_LEVELS } from '../../types'

interface LevelInfo {
  key: string
  label: string
  total: number
  learned: number
}

export default function LevelSelect() {
  const [levels, setLevels] = useState<LevelInfo[]>([])
  const [loading, setLoading] = useState(false)
  const startSession = useSessionStore(s => s.startSession)
  const stats = useStatsStore(s => s.stats)
  const dueReviewCount = useStatsStore(s => s.dueReviewCount)

  useEffect(() => {
    loadLevelInfo()
  }, [])

  async function loadLevelInfo() {
    const learnedIds = new Set((await db.learningRecords.toArray()).map(r => r.wordId))
    const infos: LevelInfo[] = []

    for (const level of WORD_LEVELS) {
      const words = await db.words.where('level').equals(level.key).toArray()
      const learned = words.filter(w => w.id && learnedIds.has(w.id)).length
      infos.push({ key: level.key, label: level.label, total: words.length, learned })
    }

    setLevels(infos)
  }

  const handleStart = async (levelKey: string) => {
    setLoading(true)
    await startSession(levelKey)
    setLoading(false)
  }

  const streak = stats?.streakDays || 0
  const totalLearned = stats?.totalWordsLearned || 0

  const levelColors: Record<string, { bg: string; border: string; icon: string }> = {
    junior: { bg: 'from-green-500 to-emerald-600', border: 'border-green-200 dark:border-green-500/30', icon: '🌱' },
    senior: { bg: 'from-blue-500 to-indigo-600', border: 'border-blue-200 dark:border-blue-500/30', icon: '📘' },
    cet4: { bg: 'from-purple-500 to-violet-600', border: 'border-purple-200 dark:border-purple-500/30', icon: '🎓' },
    cet6: { bg: 'from-orange-500 to-red-600', border: 'border-orange-200 dark:border-orange-500/30', icon: '🏆' },
  }

  return (
    <div className="min-h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-gray-50 to-blue-50/30 dark:from-[#1a1a2e] dark:to-[#16213e]">
      <div className="w-full max-w-2xl space-y-8 animate-fade-in">

        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-2">
            {getGreeting()}
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            {totalLearned > 0
              ? `已学 ${totalLearned} 词${streak > 0 ? ` · 连续 ${streak} 天` : ''}`
              : '选择一个级别，开始学习吧'
            }
          </p>
        </div>

        {/* Review Banner */}
        {dueReviewCount > 0 && (
          <button
            onClick={() => handleStart('')}
            disabled={loading}
            className="w-full bg-gradient-to-r from-orange-500 to-amber-500 rounded-2xl p-5 text-white shadow-md hover:shadow-lg transition-all text-left"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">复习模式</h3>
                <p className="text-white/80 text-sm mt-1">{dueReviewCount} 个单词待复习</p>
              </div>
              <div className="text-4xl">🔄</div>
            </div>
          </button>
        )}

        {/* Level Cards */}
        <div className="grid grid-cols-2 gap-4">
          {levels.map(level => {
            const color = levelColors[level.key] || levelColors.junior
            const progress = level.total > 0 ? Math.round((level.learned / level.total) * 100) : 0
            const remaining = level.total - level.learned

            return (
              <button
                key={level.key}
                onClick={() => handleStart(level.key)}
                disabled={loading || remaining === 0}
                className={`text-left bg-white dark:bg-white/5 rounded-2xl p-6 border ${color.border} hover:shadow-lg transition-all group disabled:opacity-60`}
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-3xl">{color.icon}</span>
                  <span className="text-xs font-medium text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-white/10 px-2 py-1 rounded-lg">
                    {level.total} 词
                  </span>
                </div>
                <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-1">
                  {level.label}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  {remaining > 0 ? `还有 ${remaining} 词未学` : '已全部学完 🎉'}
                </p>

                {/* Progress bar */}
                <div className="w-full h-2 bg-gray-100 dark:bg-white/10 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${color.bg} transition-all duration-500`}
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                  {progress}% · 已学 {level.learned}
                </p>
              </button>
            )
          })}
        </div>

        {loading && (
          <div className="text-center py-4">
            <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-sm text-gray-400">正在生成学习列表...</p>
          </div>
        )}

      </div>
    </div>
  )
}

function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 6) return '夜深了，注意休息 🌙'
  if (hour < 12) return '早上好 ☀️'
  if (hour < 18) return '下午好 💪'
  return '晚上好 🌟'
}
