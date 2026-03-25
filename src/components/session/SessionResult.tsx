import { useSessionStore } from '../../stores/useSessionStore'
import { useStatsStore } from '../../stores/useStatsStore'
import { speak } from '../../utils/tts'

export default function SessionResult() {
  const { words, quizAnswers, reset, startSession, selectedLevel } = useSessionStore()
  const updateDueCount = useStatsStore(s => s.updateDueCount)

  const total = quizAnswers.length
  const correct = quizAnswers.filter(a => a.correct).length
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0
  const wrongWords = quizAnswers.filter(a => !a.correct)

  const handleGoHome = () => {
    updateDueCount()
    reset()
  }

  const handleNextRound = async () => {
    await updateDueCount()
    await startSession(selectedLevel)
  }

  const getEmoji = () => {
    if (accuracy >= 90) return '🎉'
    if (accuracy >= 70) return '👍'
    if (accuracy >= 50) return '💪'
    return '📚'
  }

  const getMessage = () => {
    if (accuracy >= 90) return '太棒了！'
    if (accuracy >= 70) return '不错，继续加油！'
    if (accuracy >= 50) return '还需要多练习'
    return '别灰心，复习一下吧'
  }

  return (
    <div className="min-h-full flex flex-col items-center justify-center p-6 bg-gradient-to-br from-gray-50 to-blue-50/30 dark:from-[#1a1a2e] dark:to-[#16213e]">
      <div className="w-full max-w-lg space-y-6 animate-fade-in">

        {/* Score */}
        <div className="bg-white dark:bg-white/5 rounded-3xl shadow-lg border border-gray-100 dark:border-white/10 p-8 text-center">
          <div className="text-5xl mb-4">{getEmoji()}</div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2">{getMessage()}</h2>
          <div className="text-5xl font-bold text-blue-500 my-4">
            {correct}<span className="text-2xl text-gray-400">/{total}</span>
          </div>
          <p className="text-gray-500 dark:text-gray-400">
            正确率 {accuracy}%
          </p>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
            本次学习了 {words.length} 个单词
          </p>
        </div>

        {/* Wrong Words Review */}
        {wrongWords.length > 0 && (
          <div className="bg-white dark:bg-white/5 rounded-2xl border border-gray-100 dark:border-white/10 p-5">
            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
              需要加强的单词
            </h3>
            <div className="space-y-2">
              {wrongWords.map((answer, i) => {
                const word = words.find(w => w.id === answer.wordId)
                return (
                  <div
                    key={i}
                    className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
                  >
                    <span className="text-red-400 text-xs">✕</span>
                    <button
                      onClick={() => speak(answer.word)}
                      className="text-blue-500 hover:text-blue-600 text-xs"
                      title="播放发音"
                    >
                      🔊
                    </button>
                    <span className="font-medium text-gray-800 dark:text-gray-200">{answer.word}</span>
                    <span className="text-sm text-gray-400 dark:text-gray-500 truncate">
                      {word?.definitionCn}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={handleGoHome}
            className="flex-1 py-3.5 rounded-xl border border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-400 font-medium text-sm hover:bg-gray-50 dark:hover:bg-white/5 transition-all"
          >
            返回首页
          </button>
          <button
            onClick={handleNextRound}
            className="flex-1 py-3.5 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-medium text-sm hover:shadow-md transition-all"
          >
            继续学习
          </button>
        </div>

      </div>
    </div>
  )
}
