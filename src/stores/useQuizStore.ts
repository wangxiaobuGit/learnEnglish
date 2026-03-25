import { create } from 'zustand'
import { db } from '../db'
import { generateQuizSession, validateSpelling, type QuizQuestion } from '../services/quizService'
import { reviewWord } from '../services/learningService'
import { addExp, recordQuizCompletion } from '../services/gamificationService'

interface QuizStore {
  isActive: boolean
  questions: QuizQuestion[]
  currentIndex: number
  score: number
  sessionId: string
  lastAnswerCorrect: boolean | null
  isFinished: boolean
  startQuiz: () => Promise<void>
  answerQuestion: (answer: string) => Promise<boolean>
  nextQuestion: () => void
  endQuiz: () => Promise<void>
}

export const useQuizStore = create<QuizStore>((set, get) => ({
  isActive: false,
  questions: [],
  currentIndex: 0,
  score: 0,
  sessionId: '',
  lastAnswerCorrect: null,
  isFinished: false,

  startQuiz: async () => {
    const questions = await generateQuizSession(10)
    if (questions.length === 0) return
    set({
      isActive: true,
      questions,
      currentIndex: 0,
      score: 0,
      sessionId: crypto.randomUUID(),
      lastAnswerCorrect: null,
      isFinished: false,
    })
  },

  answerQuestion: async (answer: string) => {
    const { questions, currentIndex, sessionId, score } = get()
    const question = questions[currentIndex]
    if (!question) return false

    const isCorrect = validateSpelling(answer, question.word)

    await db.quizHistory.add({
      wordId: question.wordId,
      quizType: question.quizType,
      isCorrect,
      sessionId,
      answeredAt: new Date().toISOString(),
    })

    await reviewWord(question.wordId, isCorrect ? 4 : 1)

    if (isCorrect) {
      await addExp('quiz_correct')
    }

    set({
      score: isCorrect ? score + 1 : score,
      lastAnswerCorrect: isCorrect,
    })

    return isCorrect
  },

  nextQuestion: () => {
    const { currentIndex, questions } = get()
    if (currentIndex + 1 >= questions.length) {
      set({ isFinished: true })
    } else {
      set({ currentIndex: currentIndex + 1, lastAnswerCorrect: null })
    }
  },

  endQuiz: async () => {
    const { questions, score } = get()
    await recordQuizCompletion(questions.length, score)
    set({
      isActive: false,
      questions: [],
      currentIndex: 0,
      score: 0,
      lastAnswerCorrect: null,
      isFinished: false,
    })
  },
}))
