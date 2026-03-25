import { useWordStore } from '../../stores/useWordStore'
import { useFavoriteStore } from '../../stores/useFavoriteStore'

export default function LeftPanel() {
  const { recentWords, setCurrentWord } = useWordStore()
  const { favorites } = useFavoriteStore()

  return (
    <aside className="w-60 border-r border-gray-200 dark:border-gray-700 bg-white dark:bg-[#16213e] flex flex-col shrink-0 overflow-hidden">
      {/* Favorites */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-3 pb-1">
          <h2 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
            ⭐ 生词本 ({favorites.length})
          </h2>
        </div>
        <div className="px-2">
          {favorites.length === 0 && (
            <p className="text-xs text-gray-400 dark:text-gray-500 px-2 py-3">
              还没有收藏单词
            </p>
          )}
          {favorites.map(fav => fav.word && (
            <button
              key={fav.id}
              onClick={() => setCurrentWord(fav.word!)}
              className="w-full text-left px-2 py-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-sm truncate"
            >
              {fav.word.word}
            </button>
          ))}
        </div>
      </div>

      {/* Divider */}
      <hr className="border-gray-200 dark:border-gray-700" />

      {/* Recent Queries */}
      <div className="max-h-48 overflow-y-auto">
        <div className="p-3 pb-1">
          <h2 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
            🕒 最近查询
          </h2>
        </div>
        <div className="px-2 pb-2">
          {recentWords.length === 0 && (
            <p className="text-xs text-gray-400 dark:text-gray-500 px-2 py-3">
              还没有查询记录
            </p>
          )}
          {recentWords.map(word => (
            <button
              key={word.id}
              onClick={() => setCurrentWord(word)}
              className="w-full text-left px-2 py-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-sm truncate text-gray-600 dark:text-gray-400"
            >
              {word.word}
            </button>
          ))}
        </div>
      </div>
    </aside>
  )
}
