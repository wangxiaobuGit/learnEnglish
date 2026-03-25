import { create } from 'zustand'
import { db } from '../db'
import type { UserStats, Achievement } from '../types'
import { checkAndUnlockAchievements, recordStudyActivity } from '../services/gamificationService'

interface StatsStore {
  stats: UserStats | null
  achievements: Achievement[]
  recentUnlocks: string[]
  dueReviewCount: number
  loadStats: () => Promise<void>
  loadAchievements: () => Promise<void>
  onStudyAction: () => Promise<void>
  updateDueCount: () => Promise<void>
  clearRecentUnlocks: () => void
}

export const useStatsStore = create<StatsStore>((set) => ({
  stats: null,
  achievements: [],
  recentUnlocks: [],
  dueReviewCount: 0,

  loadStats: async () => {
    const stats = await db.userStats.get(1)
    if (stats) set({ stats })
  },

  loadAchievements: async () => {
    const achievements = await db.achievements.toArray()
    set({ achievements })
  },

  onStudyAction: async () => {
    await recordStudyActivity()
    const unlocked = await checkAndUnlockAchievements()
    const stats = await db.userStats.get(1)
    const achievements = await db.achievements.toArray()
    set({ stats: stats || null, achievements, recentUnlocks: unlocked })
  },

  updateDueCount: async () => {
    const today = new Date().toISOString().split('T')[0]
    const count = await db.learningRecords
      .where('nextReviewAt')
      .belowOrEqual(today)
      .count()
    set({ dueReviewCount: count })
  },

  clearRecentUnlocks: () => set({ recentUnlocks: [] }),
}))
