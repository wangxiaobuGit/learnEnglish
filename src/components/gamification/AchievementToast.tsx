import { useEffect } from 'react'
import { useStatsStore } from '../../stores/useStatsStore'

export default function AchievementToast() {
  const { recentUnlocks, clearRecentUnlocks } = useStatsStore()

  useEffect(() => {
    if (recentUnlocks.length > 0) {
      const timer = setTimeout(clearRecentUnlocks, 4000)
      return () => clearTimeout(timer)
    }
  }, [recentUnlocks, clearRecentUnlocks])

  if (recentUnlocks.length === 0) return null

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {recentUnlocks.map((name, i) => (
        <div
          key={i}
          className="bg-yellow-100 dark:bg-yellow-900/50 border border-yellow-300 dark:border-yellow-700 text-yellow-800 dark:text-yellow-200 px-4 py-3 rounded-lg shadow-lg animate-bounce text-sm font-medium"
        >
          🏆 成就解锁: {name}
        </div>
      ))}
    </div>
  )
}
