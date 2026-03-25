import { useState, useEffect, useMemo } from 'react'
import { useSessionStore } from '../../stores/useSessionStore'
import { useStatsStore } from '../../stores/useStatsStore'
import { reviewWord } from '../../services/learningService'
import { addExp } from '../../services/gamificationService'
import { db } from '../../db'
import { speak } from '../../utils/tts'
import type { Word } from '../../types'

type QuestionType = 'choice' | 'spell'

interface Question {
  word: Word
  type: QuestionType
  options?: string[]  // for choice
}

export default function SessionQuiz() {
  const { words, quizCurrentIndex, quizAnswers, recordQuizAnswer, nextQuizQuestion } = useSessionStore()
  const onStudyAction = useStatsStore(s => s.onStudyAction)

  const [answered, setAnswered] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)
  const [spellInput, setSpellInput] = useState('')

  const total = words.length
  const current = quizCurrentIndex

  // Generate questions once
  const questions = useMemo(() => {
    return words.map((word, i): Question => {
      // Alternate: odd = choice, even = spell
      const type: QuestionType = i % 2 === 0 ? 'choice' : 'spell'

      if (type === 'choice') {
        // Pick 3 random distractors from same session words
        const others = words.filter(w => w.id !== word.id)
        const shuffled = others.sort(() => Math.random() - 0.5)
        const distractors = shuffled.slice(0, 3).map(w => w.word)
        const options = [word.word, ...distractors].sort(() => Math.random() - 0.5)
        return { word, type, options }
      }

      return { word, type }
    })
  }, [words])

  const question = questions[current]

  // Reset state on question change
  useEffect(() => {
    setAnswered(false)
    setIsCorrect(false)
    setSpellInput('')
  }, [current])

  if (!question) return null

  const handleChoiceAnswer = async (choice: string) => {
    if (answered) return
    const correct = choice.toLowerCase() === question.word.word.toLowerCase()
    await submitAnswer(correct)
  }

  const handleSpellSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (answered || !spellInput.trim()) return
    const correct = spellInput.trim().toLowerCase() === question.word.word.toLowerCase()
    await submitAnswer(correct)
  }

  async function submitAnswer(correct: boolean) {
    setAnswered(true)
    setIsCorrect(correct)

    // Record in DB
    const wordId = question.word.id!
    await db.quizHistory.add({
      wordId,
      quizType: question.type,
      isCorrect: correct,
      sessionId: 'session',
      answeredAt: new Date().toISOString(),
    })
    await reviewWord(wordId, correct ? 4 : 1)
    if (correct) await addExp('quiz_correct')
    await onStudyAction()

    recordQuizAnswer(correct)

    // Speak the word
    speak(question.word.word)
  }

  const handleNext = () => {
    nextQuizQuestion()
  }

  return (
    <div className="min-h-full flex flex-col items-center justify-center p-6 bg-gradient-to-br from-gray-50 to-blue-50/30 dark:from-[#1a1a2e] dark:to-[#16213e]">
      <div className="w-full max-w-lg space-y-6">

        {/* Progress */}
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">测验</span>
          <div className="flex-1 h-2 bg-gray-200 dark:bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full transition-all duration-500"
              style={{ width: `${((current + 1) / total) * 100}%` }}
            />
          </div>
          <span className="text-sm text-gray-400 dark:text-gray-500 font-mono">
            {current + 1}/{total}
          </span>
          <span className="text-sm text-green-500 font-medium">
            ✓{quizAnswers.filter(a => a.correct).length}
          </span>
        </div>

        {/* Question Card */}
        <div className="bg-white dark:bg-white/5 rounded-3xl shadow-lg border border-gray-100 dark:border-white/10 p-8">

          {/* Definition prompt */}
          <div className="text-center mb-8">
            <p className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-3">
              {question.type === 'choice' ? '选择正确的单词' : '拼写单词'}
            </p>
            <p className="text-xl text-gray-700 dark:text-gray-200 leading-relaxed">
              {question.word.definitionCn}
            </p>
            {question.word.definitionEn && (
              <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
                {question.word.definitionEn}
              </p>
            )}
          </div>

          {/* Choice */}
          {question.type === 'choice' && (
            <div className="grid grid-cols-2 gap-3">
              {question.options?.map((option, i) => {
                let btnClass = 'border-gray-200 dark:border-white/10 hover:border-blue-400 dark:hover:border-blue-500/50 hover:bg-blue-50 dark:hover:bg-blue-500/5'

                if (answered) {
                  if (option.toLowerCase() === question.word.word.toLowerCase()) {
                    btnClass = 'border-green-400 bg-green-50 dark:bg-green-500/10 dark:border-green-500/50'
                  } else if (!isCorrect && option === spellInput) {
                    btnClass = 'border-red-400 bg-red-50 dark:bg-red-500/10 dark:border-red-500/50'
                  } else {
                    btnClass = 'border-gray-100 dark:border-white/5 opacity-50'
                  }
                }

                return (
                  <button
                    key={i}
                    onClick={() => handleChoiceAnswer(option)}
                    disabled={answered}
                    className={`px-4 py-3.5 rounded-xl border text-sm font-medium transition-all ${btnClass}`}
                  >
                    <span className="text-gray-400 mr-2">{String.fromCharCode(65 + i)}</span>
                    {option}
                  </button>
                )
              })}
            </div>
          )}

          {/* Spell */}
          {question.type === 'spell' && (
            <div>
              <p className="text-center text-sm text-gray-400 dark:text-gray-500 mb-4">
                提示: 首字母 <span className="font-bold text-blue-500 text-base">{question.word.word[0].toUpperCase()}</span>
                <span className="mx-2">·</span>
                共 {question.word.word.length} 个字母
              </p>
              <form onSubmit={handleSpellSubmit} className="flex gap-3">
                <input
                  type="text"
                  value={spellInput}
                  onChange={e => setSpellInput(e.target.value)}
                  disabled={answered}
                  placeholder="输入单词..."
                  autoFocus
                  className={`flex-1 px-4 py-3 rounded-xl border text-center text-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all ${
                    answered
                      ? isCorrect
                        ? 'border-green-400 bg-green-50 dark:bg-green-500/10'
                        : 'border-red-400 bg-red-50 dark:bg-red-500/10'
                      : 'border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5'
                  }`}
                />
                {!answered && (
                  <button
                    type="submit"
                    disabled={!spellInput.trim()}
                    className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-medium transition-all hover:shadow-md disabled:opacity-50"
                  >
                    确认
                  </button>
                )}
              </form>
            </div>
          )}

          {/* Feedback */}
          {answered && (
            <div className={`mt-6 p-4 rounded-xl text-center animate-fade-in ${
              isCorrect
                ? 'bg-green-50 dark:bg-green-500/10'
                : 'bg-red-50 dark:bg-red-500/10'
            }`}>
              <p className={`font-medium ${isCorrect ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                {isCorrect ? '✅ 正确！' : `❌ 正确答案: ${question.word.word}`}
              </p>
              {!isCorrect && question.word.phonetic && (
                <p className="text-sm text-gray-400 mt-1">{question.word.phonetic}</p>
              )}
              <button
                onClick={handleNext}
                className="mt-3 px-6 py-2 bg-white dark:bg-white/10 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/20 transition-colors border border-gray-200 dark:border-white/10"
              >
                {current + 1 < total ? '下一题 →' : '查看结果 →'}
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}
