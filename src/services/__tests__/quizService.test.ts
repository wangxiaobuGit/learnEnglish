import { describe, it, expect } from 'vitest'
import { generateDistractors, validateSpelling } from '../quizService'

describe('generateDistractors', () => {
  const pool = [
    { id: 1, word: 'apple' },
    { id: 2, word: 'banana' },
    { id: 3, word: 'cherry' },
    { id: 4, word: 'date' },
    { id: 5, word: 'elderberry' },
  ] as any[]

  it('returns 3 distractors excluding the correct word', () => {
    const result = generateDistractors('apple', pool)
    expect(result).toHaveLength(3)
    expect(result).not.toContain('apple')
  })

  it('returns fewer if pool is too small', () => {
    const smallPool = [{ id: 1, word: 'apple' }, { id: 2, word: 'banana' }] as any[]
    const result = generateDistractors('apple', smallPool)
    expect(result).toHaveLength(1)
    expect(result[0]).toBe('banana')
  })
})

describe('validateSpelling', () => {
  it('matches case-insensitively', () => {
    expect(validateSpelling('Apple', 'apple')).toBe(true)
  })

  it('trims whitespace', () => {
    expect(validateSpelling('  apple  ', 'apple')).toBe(true)
  })

  it('rejects wrong spelling', () => {
    expect(validateSpelling('aple', 'apple')).toBe(false)
  })
})
