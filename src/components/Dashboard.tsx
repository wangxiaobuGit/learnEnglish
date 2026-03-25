import { useEffect, useState } from 'react'
import { db } from '../db'
import { useWordStore } from '../stores/useWordStore'
import { useStatsStore } from '../stores/useStatsStore'
import { useQuizStore } from '../stores/useQuizStore'
import { startLearningWord } from '../services/learningService'
import { addExp, recordStudyActivity, incrementWordsLearned } from '../services/gamificationService'
import { WORD_LEVELS } from '../types'
import type { Word } from '../types'

const ALL_LEVELS = [{ key: '' as const, label: '全部' }, ...WORD_LEVELS]

export default function Dashboard() {
  const [recommendedWords, setRecommendedWords] = useState<Word[]>([])
  const [dueWords, setDueWords] = useState<Word[]>([])
  const [selectedLevel, setSelectedLevel] = useState<string>('')
  const [levelCounts, setLevelCounts] = useState<Record<string, number>>({})
  const { setCurrentWord } = useWordStore()
  const { stats, dueReviewCount, onStudyAction, updateDueCount } = useStatsStore()
  const startQuiz = useQuizStore(s => s.startQuiz)

  useEffect(() => {
    loadLevelCounts()
    loadDueWords()
  }, [])

  useEffect(() => {
    loadRecommendedWords()
  }, [selectedLevel])

  async function loadLevelCounts() {
    const counts: Record<string, number> = {}
    const total = await db.words.count()
    counts[''] = total
    for (const level of WORD_LEVELS) {
      counts[level.key] = await db.words.where('level').equals(level.key).count()
    }
    setLevelCounts(counts)
  }

  async function loadRecommendedWords() {
    const learnedIds = (await db.learningRecords.toArray()).map(r => r.wordId)

    let allWords: Word[]
    if (selectedLevel) {
      allWords = await db.words.where('level').equals(selectedLevel).toArray()
    } else {
      allWords = await db.words.toArray()
    }

    const unlearned = allWords.filter(w => w.id && !learnedIds.includes(w.id))
    const shuffled = unlearned.sort(() => Math.random() - 0.5)
    setRecommendedWords(shuffled.slice(0, 8))
  }

  async function loadDueWords() {
    const today = new Date().toISOString().split('T')[0]
    const dueRecords = await db.learningRecords.where('nextReviewAt').belowOrEqual(today).limit(6).toArray()
    const words: Word[] = []
    for (const record of dueRecords) {
      const word = await db.words.get(record.wordId)
      if (word) words.push(word)
    }
    setDueWords(words)
  }

  const handleQuickLearn = async (word: Word) => {
    if (!word.id) return
    setCurrentWord(word)
    const existing = await db.learningRecords.where('wordId').equals(word.id).first()
    if (!existing) {
      await startLearningWord(word.id)
      await addExp('learn')
      await incrementWordsLearned()
      await recordStudyActivity()
      await onStudyAction()
      await updateDueCount()
    }
  }

  const totalWords = stats?.totalWordsLearned || 0
  const streak = stats?.streakDays || 0

  return (
    <div className="flex-1 overflow-y-auto p-8 bg-gradient-to-br from-gray-50 to-blue-50/30 dark:from-[#1a1a2e] dark:to-[#16213e]">
      <div className="max-w-3xl mx-auto space-y-8">

        {/* Welcome */}
        <div className="text-center py-6 animate-fade-in">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2">
            {getGreeting()}
          </h2>
          <p className="text-gray-500 dark:text-gray-400">
            {totalWords === 0
              ? '开始你的英语学习之旅吧'
              : `已学习 ${totalWords} 个单词${streak > 0 ? `，连续学习 ${streak} 天` : ''}`
            }
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-4 animate-fade-in-up">
          <div className="bg-white dark:bg-white/5 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-white/10 hover:shadow-md transition-shadow">
            <div className="text-3xl mb-2">📚</div>
            <div className="text-2xl font-bold text-gray-800 dark:text-gray-100">{totalWords}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">已学单词</div>
          </div>
          <div className="bg-white dark:bg-white/5 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-white/10 hover:shadow-md transition-shadow">
            <div className="text-3xl mb-2">🔄</div>
            <div className="text-2xl font-bold text-orange-500">{dueReviewCount}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">待复习</div>
          </div>
          <div className="bg-white dark:bg-white/5 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-white/10 hover:shadow-md transition-shadow">
            <div className="text-3xl mb-2">🔥</div>
            <div className="text-2xl font-bold text-orange-500">{streak}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">连续天数</div>
          </div>
        </div>

        {/* Review Banner */}
        {dueReviewCount > 0 && (
          <div className="bg-gradient-to-r from-orange-500 to-amber-500 rounded-2xl p-5 text-white shadow-md animate-fade-in-up cursor-pointer hover:shadow-lg transition-shadow"
               onClick={() => startQuiz()}>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">今日复习</h3>
                <p className="text-white/80 text-sm mt-1">有 {dueReviewCount} 个单词需要复习</p>
              </div>
              <div className="text-4xl">📝</div>
            </div>
          </div>
        )}

        {/* Due Words */}
        {dueWords.length > 0 && (
          <section className="animate-fade-in-up">
            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">
              需要复习的单词
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {dueWords.map(word => (
                <button
                  key={word.id}
                  onClick={() => setCurrentWord(word)}
                  className="text-left bg-white dark:bg-white/5 rounded-xl p-4 border border-gray-100 dark:border-white/10 hover:border-orange-300 dark:hover:border-orange-500/50 hover:shadow-md transition-all group"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-800 dark:text-gray-100 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
                      {word.word}
                    </span>
                    {word.levelLabel && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 dark:bg-white/10 text-gray-400">{word.levelLabel}</span>
                    )}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400 mt-1 truncate">
                    {word.definitionCn || word.definitionEn}
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Level Tabs + Recommended */}
        <section className="animate-fade-in-up">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
              推荐学习
            </h3>
            <button
              onClick={loadRecommendedWords}
              className="text-sm text-blue-500 hover:text-blue-600 transition-colors"
            >
              换一批
            </button>
          </div>

          {/* Level Filter Tabs */}
          <div className="flex gap-2 mb-4 flex-wrap">
            {ALL_LEVELS.map(level => (
              <button
                key={level.key}
                onClick={() => setSelectedLevel(level.key)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  selectedLevel === level.key
                    ? 'bg-blue-500 text-white shadow-sm'
                    : 'bg-white dark:bg-white/5 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-white/10 hover:border-blue-300 dark:hover:border-blue-500/50'
                }`}
              >
                {level.label}
                {levelCounts[level.key] !== undefined && (
                  <span className={`ml-1.5 text-xs ${selectedLevel === level.key ? 'text-blue-100' : 'text-gray-400 dark:text-gray-500'}`}>
                    {levelCounts[level.key]}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Word Grid */}
          <div className="grid grid-cols-2 gap-3">
            {recommendedWords.map(word => (
              <button
                key={word.id}
                onClick={() => handleQuickLearn(word)}
                className="text-left bg-white dark:bg-white/5 rounded-xl p-4 border border-gray-100 dark:border-white/10 hover:border-blue-300 dark:hover:border-blue-500/50 hover:shadow-md transition-all group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-semibold text-gray-800 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                      {word.word}
                    </span>
                    {word.levelLabel && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 dark:bg-white/10 text-gray-400 shrink-0">{word.levelLabel}</span>
                    )}
                  </div>
                  <span className="text-xs text-gray-400 dark:text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 ml-2">
                    学习
                  </span>
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400 mt-1 truncate">
                  {word.definitionCn || word.definitionEn}
                </div>
                {word.phonetic && (
                  <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">{word.phonetic}</div>
                )}
              </button>
            ))}
          </div>

          {recommendedWords.length === 0 && (
            <div className="text-center py-8 text-gray-400 dark:text-gray-500 text-sm">
              {selectedLevel ? '该级别的单词已全部学完 🎉' : '所有单词已学完 🎉'}
            </div>
          )}
        </section>

      </div>
    </div>
  )
}

function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 6) return '夜深了，注意休息 🌙'
  if (hour < 12) return '早上好，开始学习吧 ☀️'
  if (hour < 18) return '下午好，继续加油 💪'
  return '晚上好，坚持学习 🌟'
}
