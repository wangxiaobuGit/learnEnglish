import type { QuizQuestion } from '../../services/quizService'

interface Props {
  question: QuizQuestion
  onAnswer: (answer: string) => void
  disabled: boolean
}

export default function ChoiceQuiz({ question, onAnswer, disabled }: Props) {
  return (
    <div>
      <p className="text-lg mb-6 text-center">
        <span className="text-gray-500 dark:text-gray-400">"{question.definitionCn}"</span>
        <br />
        <span className="text-sm text-gray-400 dark:text-gray-500">的英文是？</span>
      </p>
      <div className="grid grid-cols-2 gap-3">
        {question.options?.map((option, i) => (
          <button
            key={i}
            onClick={() => onAnswer(option)}
            disabled={disabled}
            className="px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:border-blue-400 transition-colors text-sm font-medium disabled:opacity-50"
          >
            {String.fromCharCode(65 + i)}. {option}
          </button>
        ))}
      </div>
    </div>
  )
}
