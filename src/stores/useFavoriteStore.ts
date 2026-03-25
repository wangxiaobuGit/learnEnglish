import { create } from 'zustand'
import { db } from '../db'
import type { Word, Favorite } from '../types'

interface FavoriteStore {
  favorites: (Favorite & { word?: Word })[]
  isLoading: boolean
  loadFavorites: () => Promise<void>
  addFavorite: (wordId: number) => Promise<void>
  removeFavorite: (wordId: number) => Promise<void>
  isFavorite: (wordId: number) => boolean
}

export const useFavoriteStore = create<FavoriteStore>((set, get) => ({
  favorites: [],
  isLoading: false,

  loadFavorites: async () => {
    set({ isLoading: true })
    const favs = await db.favorites.toArray()
    const wordIds = favs.map(f => f.wordId)
    const words = await db.words.where('id').anyOf(wordIds).toArray()
    const wordMap = new Map(words.map(w => [w.id!, w]))
    const enriched = favs.map(f => ({ ...f, word: wordMap.get(f.wordId) }))
    set({ favorites: enriched, isLoading: false })
  },

  addFavorite: async (wordId: number) => {
    const existing = await db.favorites.where('wordId').equals(wordId).first()
    if (existing) return
    await db.favorites.add({ wordId, addedAt: new Date().toISOString() })
    await get().loadFavorites()
  },

  removeFavorite: async (wordId: number) => {
    await db.favorites.where('wordId').equals(wordId).delete()
    await get().loadFavorites()
  },

  isFavorite: (wordId: number) => {
    return get().favorites.some(f => f.wordId === wordId)
  },
}))
