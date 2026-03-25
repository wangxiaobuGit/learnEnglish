import { db } from '../db'
import type { LearningRecord } from '../types'

interface SM2Input {
  easeFactor: number
  interval: number
  repetitions: number
}

interface SM2Output {
  easeFactor: number
  interval: number
  repetitions: number
}

export function calculateSM2(record: SM2Input, quality: number): SM2Output {
  let { easeFactor, interval, repetitions } = record

  if (quality >= 3) {
    if (repetitions === 0) {
      interval = 1
    } else if (repetitions === 1) {
      interval = 6
    } else {
      interval = Math.round(interval * easeFactor)
    }
    repetitions += 1
  } else {
    repetitions = 0
    interval = 1
  }

  easeFactor = Math.max(
    1.3,
    easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
  )

  return { easeFactor, interval, repetitions }
}

export function calculateMastery(repetitions: number, recentQualities: number[]): number {
  if (repetitions === 0 && recentQualities.length === 0) return 0
  const avg = recentQualities.length > 0
    ? recentQualities.reduce((a, b) => a + b, 0) / recentQualities.length
    : 0
  return Math.floor(Math.min(5, repetitions * 0.5 + avg * 0.5))
}

export async function reviewWord(wordId: number, quality: number): Promise<LearningRecord> {
  let record = await db.learningRecords.where('wordId').equals(wordId).first()
  const today = new Date().toISOString().split('T')[0]

  if (!record) {
    record = {
      wordId,
      easeFactor: 2.5,
      interval: 0,
      repetitions: 0,
      mastery: 0,
      nextReviewAt: today,
      lastReviewedAt: today,
    }
  }

  const sm2 = calculateSM2(record, quality)
  const recentResults = await db.quizHistory
    .where('wordId').equals(wordId)
    .reverse()
    .limit(5)
    .toArray()
  const recentQualities = recentResults.map(r => r.isCorrect ? 4 : 1)

  const nextDate = new Date()
  nextDate.setDate(nextDate.getDate() + sm2.interval)

  const updated: LearningRecord = {
    ...record,
    easeFactor: sm2.easeFactor,
    interval: sm2.interval,
    repetitions: sm2.repetitions,
    mastery: calculateMastery(sm2.repetitions, recentQualities),
    nextReviewAt: nextDate.toISOString().split('T')[0],
    lastReviewedAt: new Date().toISOString(),
  }

  if (record.id) {
    await db.learningRecords.update(record.id, updated)
  } else {
    updated.id = await db.learningRecords.add(updated)
  }

  return updated
}

export async function getDueForReview(): Promise<LearningRecord[]> {
  const today = new Date().toISOString().split('T')[0]
  return db.learningRecords.where('nextReviewAt').belowOrEqual(today).toArray()
}

export async function startLearningWord(wordId: number): Promise<LearningRecord> {
  const existing = await db.learningRecords.where('wordId').equals(wordId).first()
  if (existing) return existing

  const today = new Date().toISOString().split('T')[0]
  const record: LearningRecord = {
    wordId,
    easeFactor: 2.5,
    interval: 0,
    repetitions: 0,
    mastery: 0,
    nextReviewAt: today,
    lastReviewedAt: today,
  }
  record.id = await db.learningRecords.add(record)
  return record
}
