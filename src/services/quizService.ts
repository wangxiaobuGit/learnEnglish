import { db } from '../db'
import type { Word, QuizType } from '../types'

export interface QuizQuestion {
  wordId: number
  word: string
  definitionCn: string
  quizType: QuizType
  options?: string[]
  hint?: string
}

export function generateDistractors(correctWord: string, wordPool: Word[]): string[] {
  const candidates = wordPool
    .filter(w => w.word !== correctWord)
    .map(w => w.word)
  const shuffled = candidates.sort(() => Math.random() - 0.5)
  return shuffled.slice(0, 3)
}

export function validateSpelling(input: string, correct: string): boolean {
  return input.trim().toLowerCase() === correct.trim().toLowerCase()
}

export async function generateQuizSession(count: number = 10): Promise<QuizQuestion[]> {
  const today = new Date().toISOString().split('T')[0]
  const dueRecords = await db.learningRecords
    .where('nextReviewAt')
    .belowOrEqual(today)
    .toArray()

  const dueWordIds = dueRecords.map(r => r.wordId)
  const selectedWordIds = dueWordIds.slice(0, count)

  if (selectedWordIds.length < count) {
    const favorites = await db.favorites.toArray()
    const favWordIds = favorites
      .map(f => f.wordId)
      .filter(id => !selectedWordIds.includes(id))
    selectedWordIds.push(...favWordIds.slice(0, count - selectedWordIds.length))
  }

  if (selectedWordIds.length < count) {
    const allRecords = await db.learningRecords.toArray()
    const allIds = allRecords
      .map(r => r.wordId)
      .filter(id => !selectedWordIds.includes(id))
    selectedWordIds.push(...allIds.slice(0, count - selectedWordIds.length))
  }

  if (selectedWordIds.length === 0) return []

  const words = await db.words.where('id').anyOf(selectedWordIds).toArray()
  const allWords = await db.words.limit(100).toArray()
  const quizTypes: QuizType[] = ['choice', 'spell', 'translate']

  return words.map(word => {
    const quizType = quizTypes[Math.floor(Math.random() * quizTypes.length)]
    const question: QuizQuestion = {
      wordId: word.id!,
      word: word.word,
      definitionCn: word.definitionCn,
      quizType,
    }

    if (quizType === 'choice') {
      const distractors = generateDistractors(word.word, allWords)
      question.options = [word.word, ...distractors].sort(() => Math.random() - 0.5)
    } else if (quizType === 'spell') {
      question.hint = word.word[0].toUpperCase()
    }

    return question
  })
}
