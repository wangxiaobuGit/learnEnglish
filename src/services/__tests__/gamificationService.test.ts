import { describe, it, expect } from 'vitest'
import { calculateLevel, expForLevel, checkStreakUpdate } from '../gamificationService'

describe('calculateLevel', () => {
  it('returns level 1 for 0 EXP', () => {
    expect(calculateLevel(0)).toBe(1)
  })

  it('returns level 2 for 100 EXP', () => {
    expect(calculateLevel(100)).toBe(2)
  })

  it('returns level 3 for 215 EXP', () => {
    expect(calculateLevel(215)).toBe(3)
  })

  it('caps at level 50', () => {
    expect(calculateLevel(999999)).toBe(50)
  })
})

describe('expForLevel', () => {
  it('returns 0 for level 1', () => {
    expect(expForLevel(1)).toBe(0)
  })

  it('returns 100 for level 2', () => {
    expect(expForLevel(2)).toBe(100)
  })
})

describe('checkStreakUpdate', () => {
  it('increments streak if last study was yesterday', () => {
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    const result = checkStreakUpdate(yesterday.toISOString().split('T')[0], 5)
    expect(result.streakDays).toBe(6)
  })

  it('resets streak if last study was 2+ days ago', () => {
    const twoDaysAgo = new Date()
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2)
    const result = checkStreakUpdate(twoDaysAgo.toISOString().split('T')[0], 5)
    expect(result.streakDays).toBe(1)
  })

  it('keeps streak same if already studied today', () => {
    const today = new Date().toISOString().split('T')[0]
    const result = checkStreakUpdate(today, 5)
    expect(result.streakDays).toBe(5)
  })

  it('starts streak at 1 if no previous study', () => {
    const result = checkStreakUpdate('', 0)
    expect(result.streakDays).toBe(1)
  })
})
