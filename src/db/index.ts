import Dexie, { type Table } from 'dexie'
import type { Word, Favorite, LearningRecord, QuizResult, UserStats, Achievement } from '../types'

export class LearnEnglishDB extends Dexie {
  words!: Table<Word, number>
  favorites!: Table<Favorite, number>
  learningRecords!: Table<LearningRecord, number>
  quizHistory!: Table<QuizResult, number>
  userStats!: Table<UserStats, number>
  achievements!: Table<Achievement, number>

  constructor() {
    super('learnEnglishDB')
    this.version(1).stores({
      words: '++id, &word',
      favorites: '++id, wordId',
      learningRecords: '++id, &wordId, nextReviewAt',
      quizHistory: '++id, wordId, sessionId',
      userStats: 'id',
      achievements: '++id, &type',
    })
    this.version(2).stores({
      words: '++id, &word, level',
      favorites: '++id, wordId',
      learningRecords: '++id, &wordId, nextReviewAt',
      quizHistory: '++id, wordId, sessionId',
      userStats: 'id',
      achievements: '++id, &type',
    }).upgrade(tx => {
      // Existing words without level get empty level
      return tx.table('words').toCollection().modify(word => {
        if (!word.level) word.level = ''
      })
    })
  }
}

export const db = new LearnEnglishDB()

export async function initializeDB() {
  const statsCount = await db.userStats.count()
  if (statsCount === 0) {
    await db.userStats.add({
      id: 1,
      totalWordsLearned: 0,
      streakDays: 0,
      lastStudyDate: '',
      exp: 0,
      level: 1,
    })
  }

  const achievementCount = await db.achievements.count()
  if (achievementCount === 0) {
    await db.achievements.bulkAdd(getDefaultAchievements())
  }
}

function getDefaultAchievements(): Achievement[] {
  return [
    { type: 'first_word', name: '初次学习', description: '学习第一个单词', targetValue: 1, currentValue: 0, unlockedAt: null },
    { type: 'words_100', name: '百词达人', description: '累计学习100个单词', targetValue: 100, currentValue: 0, unlockedAt: null },
    { type: 'words_500', name: '词汇能手', description: '累计学习500个单词', targetValue: 500, currentValue: 0, unlockedAt: null },
    { type: 'words_1000', name: '千词大师', description: '累计学习1000个单词', targetValue: 1000, currentValue: 0, unlockedAt: null },
    { type: 'words_5000', name: '词汇之王', description: '累计学习5000个单词', targetValue: 5000, currentValue: 0, unlockedAt: null },
    { type: 'streak_7', name: '一周坚持', description: '连续学习7天', targetValue: 7, currentValue: 0, unlockedAt: null },
    { type: 'streak_30', name: '月度之星', description: '连续学习30天', targetValue: 30, currentValue: 0, unlockedAt: null },
    { type: 'streak_100', name: '百日征途', description: '连续学习100天', targetValue: 100, currentValue: 0, unlockedAt: null },
    { type: 'first_quiz', name: '首次测验', description: '完成第一次测验', targetValue: 1, currentValue: 0, unlockedAt: null },
    { type: 'perfect_quiz', name: '完美答卷', description: '一次测验全部答对', targetValue: 1, currentValue: 0, unlockedAt: null },
    { type: 'quiz_100', name: '百题斩', description: '累计答对100题', targetValue: 100, currentValue: 0, unlockedAt: null },
    { type: 'quiz_1000', name: '千题王', description: '累计答对1000题', targetValue: 1000, currentValue: 0, unlockedAt: null },
    { type: 'mastery_first', name: '完全掌握', description: '第一个单词达到掌握度5', targetValue: 1, currentValue: 0, unlockedAt: null },
    { type: 'mastery_50', name: '熟练达人', description: '50个单词达到掌握度5', targetValue: 50, currentValue: 0, unlockedAt: null },
    { type: 'mastery_200', name: '精通大师', description: '200个单词达到掌握度5', targetValue: 200, currentValue: 0, unlockedAt: null },
  ]
}

export async function importDictionary() {
  const base = import.meta.env.BASE_URL

  // Import original dictionary.json (basic words)
  const wordCount = await db.words.count()
  if (wordCount === 0) {
    const response = await fetch(base + 'dictionary.json')
    const words: Word[] = await response.json()
    await db.words.bulkAdd(words)
  }

  // Import level-based dictionaries
  const levels = ['junior', 'senior', 'cet4', 'cet6']
  for (const level of levels) {
    // Check if this level has already been imported
    const existingCount = await db.words.where('level').equals(level).count()
    if (existingCount > 0) continue

    try {
      const resp = await fetch(base + `dicts/${level}.json`)
      if (!resp.ok) continue
      const words: Word[] = await resp.json()

      // Batch import, skip duplicates
      const BATCH_SIZE = 500
      for (let i = 0; i < words.length; i += BATCH_SIZE) {
        const batch = words.slice(i, i + BATCH_SIZE)
        // Filter out words that already exist
        const newWords: Word[] = []
        for (const w of batch) {
          const exists = await db.words.where('word').equalsIgnoreCase(w.word).first()
          if (!exists) newWords.push(w)
        }
        if (newWords.length > 0) {
          await db.words.bulkAdd(newWords)
        }
      }
    } catch {
      // Level file not available, skip
    }
  }
}
