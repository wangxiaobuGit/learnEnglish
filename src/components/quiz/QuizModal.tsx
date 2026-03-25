import { useQuizStore } from '../../stores/useQuizStore'
import { useStatsStore } from '../../stores/useStatsStore'
import ChoiceQuiz from './ChoiceQuiz'
import SpellQuiz from './SpellQuiz'
import TranslateQuiz from './TranslateQuiz'

export default function QuizModal() {
  const {
    isActive, questions, currentIndex, score,
    lastAnswerCorrect, isFinished,
    answerQuestion, nextQuestion, endQuiz,
  } = useQuizStore()
  const onStudyAction = useStatsStore(s => s.onStudyAction)

  if (!isActive) return null

  const question = questions[currentIndex]
  const total = questions.length
  const disabled = lastAnswerCorrect !== null

  const handleAnswer = async (answer: string) => {
    await answerQuestion(answer)
    await onStudyAction()
  }

  const handleFinish = () => {
    endQuiz()
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-[#16213e] rounded-2xl shadow-xl w-full max-w-lg mx-4 p-6">
        {isFinished ? (
          <div className="text-center">
            <p className="text-4xl mb-4">🎉</p>
            <h2 className="text-xl font-bold mb-2">测验完成！</h2>
            <p className="text-3xl font-bold text-blue-500 mb-2">{score}/{total}</p>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              正确率 {total > 0 ? Math.round((score / total) * 100) : 0}%
            </p>
            <button
              onClick={handleFinish}
              className="px-8 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors"
            >
              完成
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                第 {currentIndex + 1}/{total} 题
              </span>
              <span className="text-sm font-medium text-green-500">
                ✓ {score}
              </span>
            </div>

            <div className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full mb-6">
              <div
                className="h-full bg-blue-500 rounded-full transition-all duration-300"
                style={{ width: `${((currentIndex + 1) / total) * 100}%` }}
              />
            </div>

            {question?.quizType === 'choice' && (
              <ChoiceQuiz question={question} onAnswer={handleAnswer} disabled={disabled} />
            )}
            {question?.quizType === 'spell' && (
              <SpellQuiz question={question} onAnswer={handleAnswer} disabled={disabled} />
            )}
            {question?.quizType === 'translate' && (
              <TranslateQuiz question={question} onAnswer={handleAnswer} disabled={disabled} />
            )}

            {lastAnswerCorrect !== null && (
              <div className={`mt-4 p-3 rounded-lg text-center text-sm font-medium ${
                lastAnswerCorrect
                  ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                  : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
              }`}>
                {lastAnswerCorrect ? '✅ 正确！+20 EXP' : `❌ 正确答案: ${question?.word}`}
                <button
                  onClick={nextQuestion}
                  className="ml-4 underline hover:no-underline"
                >
                  下一题 →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
