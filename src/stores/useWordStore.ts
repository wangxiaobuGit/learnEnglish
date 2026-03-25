import { create } from 'zustand'
import type { Word } from '../types'
import { lookupWord, searchWords } from '../services/dictionaryService'

interface WordStore {
  currentWord: Word | null
  recentWords: Word[]
  searchResults: Word[]
  isLoading: boolean
  error: string | null
  lookup: (query: string) => Promise<void>
  search: (prefix: string) => Promise<void>
  setCurrentWord: (word: Word | null) => void
}

export const useWordStore = create<WordStore>((set, get) => ({
  currentWord: null,
  recentWords: [],
  searchResults: [],
  isLoading: false,
  error: null,

  lookup: async (query: string) => {
    set({ isLoading: true, error: null })
    try {
      const word = await lookupWord(query)
      if (word) {
        const recent = get().recentWords.filter(w => w.word !== word.word)
        set({
          currentWord: word,
          recentWords: [word, ...recent].slice(0, 20),
          isLoading: false,
        })
      } else {
        set({ error: '未找到该单词', isLoading: false })
      }
    } catch {
      set({ error: '查询失败，请重试', isLoading: false })
    }
  },

  search: async (prefix: string) => {
    const results = await searchWords(prefix)
    set({ searchResults: results })
  },

  setCurrentWord: (word: Word | null) => set({ currentWord: word, error: null }),
}))
