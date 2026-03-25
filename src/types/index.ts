export interface Word {
  id?: number
  word: string
  phonetic: string
  definitionEn: string
  definitionCn: string
  examples: string[]
  collocations: string[]
  synonyms: string[]
  antonyms: string[]
  level?: 'junior' | 'senior' | 'cet4' | 'cet6' | ''
  levelLabel?: string
  source: 'local' | 'api'
  createdAt: string
}

export const WORD_LEVELS = [
  { key: 'junior' as const, label: '初中' },
  { key: 'senior' as const, label: '高中' },
  { key: 'cet4' as const, label: '四级' },
  { key: 'cet6' as const, label: '六级' },
] as const

export interface Favorite {
  id?: number
  wordId: number
  addedAt: string
}

export interface LearningRecord {
  id?: number
  wordId: number
  easeFactor: number
  interval: number
  repetitions: number
  mastery: number
  nextReviewAt: string
  lastReviewedAt: string
}

export interface QuizResult {
  id?: number
  wordId: number
  quizType: 'choice' | 'spell' | 'translate'
  isCorrect: boolean
  sessionId: string
  answeredAt: string
}

export interface UserStats {
  id: number
  totalWordsLearned: number
  streakDays: number
  lastStudyDate: string
  exp: number
  level: number
}

export interface Achievement {
  id?: number
  type: string
  name: string
  description: string
  targetValue: number
  currentValue: number
  unlockedAt: string | null
}

export type QuizType = 'choice' | 'spell' | 'translate'
