import { describe, it, expect } from 'vitest'
import { calculateSM2, calculateMastery } from '../learningService'

describe('calculateSM2', () => {
  const defaultRecord = {
    easeFactor: 2.5,
    interval: 0,
    repetitions: 0,
  }

  it('sets interval to 1 on first successful recall', () => {
    const result = calculateSM2(defaultRecord, 4)
    expect(result.interval).toBe(1)
    expect(result.repetitions).toBe(1)
  })

  it('sets interval to 6 on second successful recall', () => {
    const result = calculateSM2({ easeFactor: 2.5, interval: 1, repetitions: 1 }, 4)
    expect(result.interval).toBe(6)
    expect(result.repetitions).toBe(2)
  })

  it('multiplies interval by ease factor on subsequent recalls', () => {
    const result = calculateSM2({ easeFactor: 2.5, interval: 6, repetitions: 2 }, 4)
    expect(result.interval).toBe(15)
    expect(result.repetitions).toBe(3)
  })

  it('resets on failed recall (q < 3)', () => {
    const result = calculateSM2({ easeFactor: 2.5, interval: 15, repetitions: 3 }, 2)
    expect(result.interval).toBe(1)
    expect(result.repetitions).toBe(0)
  })

  it('ease factor never goes below 1.3', () => {
    const result = calculateSM2(defaultRecord, 0)
    expect(result.easeFactor).toBeGreaterThanOrEqual(1.3)
  })

  it('ease factor increases with high quality', () => {
    const result = calculateSM2(defaultRecord, 5)
    expect(result.easeFactor).toBeGreaterThan(2.5)
  })
})

describe('calculateMastery', () => {
  it('returns 0 for no repetitions and no history', () => {
    expect(calculateMastery(0, [])).toBe(0)
  })

  it('returns capped value based on repetitions and quality', () => {
    expect(calculateMastery(6, [5, 5, 5, 4, 4])).toBe(5)
  })

  it('returns low mastery for poor recent quality', () => {
    expect(calculateMastery(3, [1, 2, 1, 2, 1])).toBeLessThanOrEqual(2)
  })
})
