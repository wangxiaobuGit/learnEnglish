import { useStatsStore } from '../../stores/useStatsStore'
import LevelBadge from '../gamification/LevelBadge'
import StreakDisplay from '../gamification/StreakDisplay'
import ExpBar from '../gamification/ExpBar'

interface TopBarProps {
  isDark: boolean
  onToggleTheme: () => void
  onOpenBackup: () => void
}

export default function TopBar({ isDark, onToggleTheme, onOpenBackup }: TopBarProps) {
  const stats = useStatsStore(s => s.stats)
  const dueReviewCount = useStatsStore(s => s.dueReviewCount)

  return (
    <header className="h-14 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-[#16213e] px-4 flex items-center justify-between shrink-0">
      <div className="flex items-center gap-4">
        <h1 className="text-lg font-bold">📖 英语单词学习</h1>
        {stats && (
          <>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              已学 <span className="font-medium text-gray-900 dark:text-gray-100">{stats.totalWordsLearned}</span> 词
            </span>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              待复习 <span className="font-medium text-orange-500">{dueReviewCount}</span> 词
            </span>
          </>
        )}
      </div>
      <div className="flex items-center gap-4">
        {stats && (
          <>
            <StreakDisplay days={stats.streakDays} />
            <LevelBadge level={stats.level} />
            <ExpBar exp={stats.exp} level={stats.level} />
          </>
        )}
        <button
          onClick={onOpenBackup}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          title="数据管理"
        >
          ⚙️
        </button>
        <button
          onClick={onToggleTheme}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          title={isDark ? '切换亮色模式' : '切换暗色模式'}
        >
          {isDark ? '☀️' : '🌙'}
        </button>
      </div>
    </header>
  )
}
