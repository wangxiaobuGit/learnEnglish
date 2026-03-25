import { useEffect, useState } from 'react'
import { initializeDB, importDictionary } from './db'
import { useTheme } from './hooks/useTheme'
import { useStatsStore } from './stores/useStatsStore'
import { useSessionStore } from './stores/useSessionStore'
import LevelSelect from './components/session/LevelSelect'
import Flashcard from './components/session/Flashcard'
import SessionQuiz from './components/session/SessionQuiz'
import SessionResult from './components/session/SessionResult'
import AchievementToast from './components/gamification/AchievementToast'
import DataBackup from './components/DataBackup'
import LevelBadge from './components/gamification/LevelBadge'
import StreakDisplay from './components/gamification/StreakDisplay'
import ExpBar from './components/gamification/ExpBar'

function App() {
  const { isDark, toggle } = useTheme()
  const [dbReady, setDbReady] = useState(false)
  const [importProgress, setImportProgress] = useState<string | null>(null)
  const [showBackup, setShowBackup] = useState(false)
  const loadStats = useStatsStore(s => s.loadStats)
  const loadAchievements = useStatsStore(s => s.loadAchievements)
  const updateDueCount = useStatsStore(s => s.updateDueCount)
  const stats = useStatsStore(s => s.stats)
  const phase = useSessionStore(s => s.phase)

  useEffect(() => {
    async function init() {
      setImportProgress('正在初始化数据库...')
      await initializeDB()
      setImportProgress('正在加载词库...')
      await importDictionary()
      await loadStats()
      await loadAchievements()
      await updateDueCount()
      setImportProgress(null)
      setDbReady(true)
    }
    init()
  }, [])

  if (!dbReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-blue-50/30 dark:from-[#1a1a2e] dark:to-[#16213e]">
        <div className="text-center animate-fade-in">
          <div className="w-12 h-12 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400 text-sm">{importProgress || '加载中...'}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-[#1a1a2e]">
      {/* Top Bar */}
      <header className="h-12 border-b border-gray-200/80 dark:border-white/10 bg-white/80 dark:bg-[#16213e]/80 backdrop-blur-sm px-5 flex items-center justify-between shrink-0">
        <h1 className="text-sm font-bold text-gray-800 dark:text-gray-100">📖 英语单词学习</h1>
        <div className="flex items-center gap-3">
          {stats && (
            <>
              <StreakDisplay days={stats.streakDays} />
              <LevelBadge level={stats.level} />
              <ExpBar exp={stats.exp} level={stats.level} />
            </>
          )}
          <div className="w-px h-5 bg-gray-200 dark:bg-white/10" />
          <button
            onClick={() => setShowBackup(true)}
            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-white/10 transition-colors text-gray-400"
            title="数据管理"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
          <button
            onClick={toggle}
            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-white/10 transition-colors text-gray-400"
            title={isDark ? '亮色模式' : '暗色模式'}
          >
            {isDark ? '☀️' : '🌙'}
          </button>
        </div>
      </header>

      {/* Main Content - Session Flow */}
      <main className="flex-1 overflow-y-auto">
        {phase === 'select' && <LevelSelect />}
        {phase === 'learning' && <Flashcard />}
        {phase === 'quiz' && <SessionQuiz />}
        {phase === 'result' && <SessionResult />}
      </main>

      <AchievementToast />
      {showBackup && <DataBackup onClose={() => setShowBackup(false)} />}
    </div>
  )
}

export default App
