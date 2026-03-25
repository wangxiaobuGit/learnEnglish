import { create } from 'zustand'
import { db } from '../db'
import { startLearningWord } from '../services/learningService'
import { addExp, recordStudyActivity, incrementWordsLearned } from '../services/gamificationService'
import type { Word } from '../types'

type SessionPhase = 'select' | 'learning' | 'quiz' | 'result'

interface SessionStore {
  phase: SessionPhase
  selectedLevel: string
  words: Word[]
  currentIndex: number
  // Quiz state
  quizAnswers: { wordId: number; word: string; correct: boolean }[]
  quizCurrentIndex: number

  startSession: (level: string, count?: number) => Promise<void>
  nextWord: () => void
  prevWord: () => void
  finishLearning: () => void
  recordQuizAnswer: (correct: boolean) => void
  nextQuizQuestion: () => void
  finishQuiz: () => void
  reset: () => void
}

export const useSessionStore = create<SessionStore>((set, get) => ({
  phase: 'select',
  selectedLevel: '',
  words: [],
  currentIndex: 0,
  quizAnswers: [],
  quizCurrentIndex: 0,

  startSession: async (level: string, count = 20) => {
    // Get words for this level that haven't been learned yet
    const learnedIds = (await db.learningRecords.toArray()).map(r => r.wordId)

    let candidates: Word[]
    if (level) {
      candidates = await db.words.where('level').equals(level).toArray()
    } else {
      candidates = await db.words.toArray()
    }

    const unlearned = candidates.filter(w => w.id && !learnedIds.includes(w.id))

    // If not enough unlearned, include some learned ones for review
    let selected: Word[]
    if (unlearned.length >= count) {
      const shuffled = unlearned.sort(() => Math.random() - 0.5)
      selected = shuffled.slice(0, count)
    } else {
      const learned = candidates
        .filter(w => w.id && learnedIds.includes(w.id))
        .sort(() => Math.random() - 0.5)
      selected = [...unlearned, ...learned.slice(0, count - unlearned.length)]
    }

    if (selected.length === 0) return

    // Mark all as learning
    for (const word of selected) {
      if (!word.id) continue
      const exists = await db.learningRecords.where('wordId').equals(word.id).first()
      if (!exists) {
        await startLearningWord(word.id)
        await addExp('learn')
        await incrementWordsLearned()
      }
    }
    await recordStudyActivity()

    set({
      phase: 'learning',
      selectedLevel: level,
      words: selected,
      currentIndex: 0,
      quizAnswers: [],
      quizCurrentIndex: 0,
    })
  },

  nextWord: () => {
    const { currentIndex, words } = get()
    if (currentIndex < words.length - 1) {
      set({ currentIndex: currentIndex + 1 })
    }
  },

  prevWord: () => {
    const { currentIndex } = get()
    if (currentIndex > 0) {
      set({ currentIndex: currentIndex - 1 })
    }
  },

  finishLearning: () => {
    set({ phase: 'quiz', quizCurrentIndex: 0, quizAnswers: [] })
  },

  recordQuizAnswer: (correct: boolean) => {
    const { words, quizCurrentIndex, quizAnswers } = get()
    const word = words[quizCurrentIndex]
    set({
      quizAnswers: [...quizAnswers, { wordId: word.id!, word: word.word, correct }],
    })
  },

  nextQuizQuestion: () => {
    const { quizCurrentIndex, words } = get()
    if (quizCurrentIndex + 1 >= words.length) {
      set({ phase: 'result' })
    } else {
      set({ quizCurrentIndex: quizCurrentIndex + 1 })
    }
  },

  finishQuiz: () => {
    set({ phase: 'result' })
  },

  reset: () => {
    set({
      phase: 'select',
      selectedLevel: '',
      words: [],
      currentIndex: 0,
      quizAnswers: [],
      quizCurrentIndex: 0,
    })
  },
}))
