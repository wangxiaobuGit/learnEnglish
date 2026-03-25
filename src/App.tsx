import { useEffect, useState } from 'react'
import { initializeDB, importDictionary } from './db'
import { useTheme } from './hooks/useTheme'
import { useStatsStore } from './stores/useStatsStore'
import { useFavoriteStore } from './stores/useFavoriteStore'
import TopBar from './components/layout/TopBar'
import LeftPanel from './components/layout/LeftPanel'
import CenterPanel from './components/layout/CenterPanel'
import RightPanel from './components/layout/RightPanel'
import QuizModal from './components/quiz/QuizModal'
import AchievementToast from './components/gamification/AchievementToast'
import DataBackup from './components/DataBackup'

function App() {
  const { isDark, toggle } = useTheme()
  const [dbReady, setDbReady] = useState(false)
  const [importProgress, setImportProgress] = useState<string | null>(null)
  const [showBackup, setShowBackup] = useState(false)
  const loadStats = useStatsStore(s => s.loadStats)
  const loadAchievements = useStatsStore(s => s.loadAchievements)
  const updateDueCount = useStatsStore(s => s.updateDueCount)
  const loadFavorites = useFavoriteStore(s => s.loadFavorites)

  useEffect(() => {
    async function init() {
      setImportProgress('正在初始化数据库...')
      await initializeDB()
      setImportProgress('正在加载词库...')
      await importDictionary()
      await loadStats()
      await loadAchievements()
      await updateDueCount()
      await loadFavorites()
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
      <TopBar isDark={isDark} onToggleTheme={toggle} onOpenBackup={() => setShowBackup(true)} />
      <div className="flex flex-1 overflow-hidden">
        <LeftPanel />
        <CenterPanel />
        <RightPanel />
      </div>
      <QuizModal />
      <AchievementToast />
      {showBackup && <DataBackup onClose={() => setShowBackup(false)} />}
    </div>
  )
}

export default App
