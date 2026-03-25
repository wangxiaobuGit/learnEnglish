import { db } from '../db'
import type { UserStats } from '../types'

export function expForLevel(level: number): number {
  if (level <= 1) return 0
  let total = 0
  for (let i = 2; i <= level; i++) {
    total += Math.floor(100 * Math.pow(1.15, i - 2))
  }
  return total
}

export function calculateLevel(exp: number): number {
  for (let level = 50; level >= 1; level--) {
    if (exp >= expForLevel(level)) return level
  }
  return 1
}

export function checkStreakUpdate(
  lastStudyDate: string,
  currentStreak: number
): { streakDays: number; isNewDay: boolean } {
  const today = new Date().toISOString().split('T')[0]
  if (lastStudyDate === today) {
    return { streakDays: currentStreak, isNewDay: false }
  }
  if (!lastStudyDate) {
    return { streakDays: 1, isNewDay: true }
  }
  const last = new Date(lastStudyDate)
  const now = new Date(today)
  const diffDays = Math.floor((now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24))
  if (diffDays === 1) {
    return { streakDays: currentStreak + 1, isNewDay: true }
  }
  return { streakDays: 1, isNewDay: true }
}

export type ExpEvent = 'learn' | 'review' | 'quiz_correct' | 'streak_bonus'

const EXP_VALUES: Record<ExpEvent, number> = {
  learn: 10,
  review: 5,
  quiz_correct: 20,
  streak_bonus: 50,
}

export async function addExp(event: ExpEvent): Promise<UserStats> {
  const stats = await db.userStats.get(1)
  if (!stats) throw new Error('UserStats not initialized')

  const expGain = EXP_VALUES[event]
  const newExp = stats.exp + expGain
  const newLevel = calculateLevel(newExp)

  await db.userStats.update(1, { exp: newExp, level: newLevel })
  return { ...stats, exp: newExp, level: newLevel }
}

export async function incrementWordsLearned(): Promise<void> {
  const stats = await db.userStats.get(1)
  if (!stats) return
  await db.userStats.update(1, { totalWordsLearned: stats.totalWordsLearned + 1 })
}

export async function recordQuizCompletion(totalQuestions: number, correctCount: number): Promise<void> {
  const firstQuiz = await db.achievements.where('type').equals('first_quiz').first()
  if (firstQuiz && !firstQuiz.unlockedAt) {
    await db.achievements.update(firstQuiz.id!, { currentValue: 1, unlockedAt: new Date().toISOString() })
  }
  if (correctCount === totalQuestions && totalQuestions > 0) {
    const perfectQuiz = await db.achievements.where('type').equals('perfect_quiz').first()
    if (perfectQuiz && !perfectQuiz.unlockedAt) {
      await db.achievements.update(perfectQuiz.id!, { currentValue: 1, unlockedAt: new Date().toISOString() })
    }
  }
}

export async function recordStudyActivity(): Promise<UserStats> {
  const stats = await db.userStats.get(1)
  if (!stats) throw new Error('UserStats not initialized')

  const today = new Date().toISOString().split('T')[0]
  const { streakDays, isNewDay } = checkStreakUpdate(stats.lastStudyDate, stats.streakDays)

  const updates: Partial<UserStats> = {
    streakDays,
    lastStudyDate: today,
  }

  if (isNewDay) {
    updates.exp = stats.exp + EXP_VALUES.streak_bonus
    updates.level = calculateLevel(updates.exp)
  }

  await db.userStats.update(1, updates)
  return { ...stats, ...updates }
}

export async function checkAndUnlockAchievements(): Promise<string[]> {
  const stats = await db.userStats.get(1)
  if (!stats) return []

  const achievements = await db.achievements.toArray()
  const unlocked: string[] = []

  for (const achievement of achievements) {
    if (achievement.unlockedAt) continue

    let currentValue = 0
    switch (achievement.type) {
      case 'first_word':
      case 'words_100':
      case 'words_500':
      case 'words_1000':
      case 'words_5000':
        currentValue = stats.totalWordsLearned
        break
      case 'streak_7':
      case 'streak_30':
      case 'streak_100':
        currentValue = stats.streakDays
        break
      case 'quiz_100':
      case 'quiz_1000': {
        currentValue = await db.quizHistory.filter(q => q.isCorrect === true).count()
        break
      }
      case 'mastery_first':
      case 'mastery_50':
      case 'mastery_200': {
        currentValue = await db.learningRecords.filter(r => r.mastery >= 5).count()
        break
      }
    }

    if (currentValue !== achievement.currentValue) {
      await db.achievements.update(achievement.id!, { currentValue })
    }

    if (currentValue >= achievement.targetValue) {
      await db.achievements.update(achievement.id!, {
        currentValue,
        unlockedAt: new Date().toISOString(),
      })
      unlocked.push(achievement.name)
    }
  }

  return unlocked
}
