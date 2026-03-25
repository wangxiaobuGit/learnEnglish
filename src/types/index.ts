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
  source: 'local' | 'api'
  createdAt: string
}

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
