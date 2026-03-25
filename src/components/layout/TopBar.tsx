import { useState } from 'react'
import { useStatsStore } from '../../stores/useStatsStore'
import { useWordStore } from '../../stores/useWordStore'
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
  const { isLoading, lookup } = useWordStore()
  const [query, setQuery] = useState('')

  const handleSearch = async () => {
    if (!query.trim()) return
    await lookup(query.trim())
    setQuery('')
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch()
  }

  return (
    <header className="h-14 border-b border-gray-200/80 dark:border-white/10 bg-white/80 dark:bg-[#16213e]/80 backdrop-blur-sm px-5 flex items-center justify-between shrink-0">
      <div className="flex items-center gap-3">
        <h1 className="text-base font-bold text-gray-800 dark:text-gray-100">📖 英语单词学习</h1>
      </div>

      {/* Centered Search */}
      <div className="flex-1 max-w-md mx-6">
        <div className="relative">
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="搜索单词..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-400 transition-all placeholder:text-gray-400"
          />
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          {isLoading && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        {stats && (
          <>
            <StreakDisplay days={stats.streakDays} />
            <LevelBadge level={stats.level} />
            <ExpBar exp={stats.exp} level={stats.level} />
          </>
        )}
        <div className="w-px h-6 bg-gray-200 dark:bg-white/10" />
        <button
          onClick={onOpenBackup}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-white/10 transition-colors text-gray-500 dark:text-gray-400"
          title="数据管理"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>
        <button
          onClick={onToggleTheme}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-white/10 transition-colors text-gray-500 dark:text-gray-400"
          title={isDark ? '切换亮色模式' : '切换暗色模式'}
        >
          {isDark ? '☀️' : '🌙'}
        </button>
      </div>
    </header>
  )
}
