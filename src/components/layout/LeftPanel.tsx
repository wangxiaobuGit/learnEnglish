import { useWordStore } from '../../stores/useWordStore'
import { useFavoriteStore } from '../../stores/useFavoriteStore'

export default function LeftPanel() {
  const { recentWords, setCurrentWord, currentWord } = useWordStore()
  const { favorites } = useFavoriteStore()

  return (
    <aside className="w-56 border-r border-gray-200/80 dark:border-white/10 bg-white/50 dark:bg-[#16213e]/50 backdrop-blur-sm flex flex-col shrink-0 overflow-hidden">
      {/* Favorites */}
      <div className="flex-1 overflow-y-auto">
        <div className="px-4 pt-4 pb-2">
          <h2 className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
            <span>⭐</span>
            <span>生词本</span>
            <span className="ml-auto text-[10px] bg-gray-100 dark:bg-white/10 text-gray-500 dark:text-gray-400 px-1.5 py-0.5 rounded-full">{favorites.length}</span>
          </h2>
        </div>
        <div className="px-2">
          {favorites.length === 0 && (
            <p className="text-xs text-gray-400 dark:text-gray-500 px-3 py-4 text-center">
              收藏单词会出现在这里
            </p>
          )}
          {favorites.map(fav => fav.word && (
            <button
              key={fav.id}
              onClick={() => setCurrentWord(fav.word!)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm truncate transition-all ${
                currentWord?.id === fav.word.id
                  ? 'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 font-medium'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5'
              }`}
            >
              <span>{fav.word.word}</span>
              {fav.word.definitionCn && (
                <span className="block text-xs text-gray-400 dark:text-gray-500 mt-0.5 truncate">{fav.word.definitionCn}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Divider */}
      <div className="mx-4">
        <hr className="border-gray-100 dark:border-white/5" />
      </div>

      {/* Recent Queries */}
      <div className="max-h-48 overflow-y-auto">
        <div className="px-4 pt-3 pb-2">
          <h2 className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
            <span>🕒</span>
            <span>最近查询</span>
          </h2>
        </div>
        <div className="px-2 pb-3">
          {recentWords.length === 0 && (
            <p className="text-xs text-gray-400 dark:text-gray-500 px-3 py-4 text-center">
              查询过的单词会出现在这里
            </p>
          )}
          {recentWords.map(word => (
            <button
              key={word.id}
              onClick={() => setCurrentWord(word)}
              className={`w-full text-left px-3 py-1.5 rounded-lg text-sm truncate transition-all ${
                currentWord?.id === word.id
                  ? 'text-blue-600 dark:text-blue-400 font-medium'
                  : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              {word.word}
            </button>
          ))}
        </div>
      </div>
    </aside>
  )
}
