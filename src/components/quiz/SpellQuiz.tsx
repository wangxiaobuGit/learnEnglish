import { useState } from 'react'
import type { QuizQuestion } from '../../services/quizService'

interface Props {
  question: QuizQuestion
  onAnswer: (answer: string) => void
  disabled: boolean
}

export default function SpellQuiz({ question, onAnswer, disabled }: Props) {
  const [input, setInput] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (input.trim()) onAnswer(input.trim())
  }

  return (
    <div>
      <p className="text-lg mb-2 text-center">
        <span className="text-gray-500 dark:text-gray-400">"{question.definitionCn}"</span>
      </p>
      <p className="text-sm text-center text-gray-400 dark:text-gray-500 mb-6">
        提示: 首字母为 <span className="font-bold text-blue-500">{question.hint}</span>
      </p>
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          disabled={disabled}
          placeholder="输入单词..."
          autoFocus
          className="flex-1 px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-center text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          disabled={disabled || !input.trim()}
          className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
        >
          确认
        </button>
      </form>
    </div>
  )
}
