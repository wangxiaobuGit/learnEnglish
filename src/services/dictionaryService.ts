import { db } from '../db'
import type { Word } from '../types'

const API_BASE = 'https://api.dictionaryapi.dev/api/v2/entries/en'

export async function lookupWord(query: string): Promise<Word | null> {
  const normalized = query.trim().toLowerCase()
  if (!normalized) return null

  const local = await db.words.where('word').equalsIgnoreCase(normalized).first()
  if (local && local.examples.length >= 3) return local

  try {
    const apiData = await fetchFromAPI(normalized)
    if (apiData) {
      const merged = mergeWordData(local || null, apiData)
      if (local?.id) {
        await db.words.update(local.id, merged as any)
        return { ...merged, id: local.id }
      } else {
        const id = await db.words.add(merged)
        return { ...merged, id }
      }
    }
  } catch {
    // API failed, fall through
  }

  return local || null
}

async function fetchFromAPI(word: string): Promise<Partial<Word> | null> {
  const response = await fetch(`${API_BASE}/${encodeURIComponent(word)}`)
  if (!response.ok) return null

  const data = await response.json()
  if (!Array.isArray(data) || data.length === 0) return null

  const entry = data[0]
  const meanings = entry.meanings || []

  const examples: string[] = []
  const synonyms: string[] = []
  const antonyms: string[] = []
  let definitionEn = ''

  for (const meaning of meanings) {
    for (const def of meaning.definitions || []) {
      if (!definitionEn) definitionEn = def.definition || ''
      if (def.example) examples.push(def.example)
      synonyms.push(...(def.synonyms || []))
      antonyms.push(...(def.antonyms || []))
    }
    synonyms.push(...(meaning.synonyms || []))
    antonyms.push(...(meaning.antonyms || []))
  }

  return {
    word: entry.word,
    phonetic: entry.phonetic || entry.phonetics?.[0]?.text || '',
    definitionEn,
    examples: [...new Set(examples)].slice(0, 5),
    synonyms: [...new Set(synonyms)].slice(0, 10),
    antonyms: [...new Set(antonyms)].slice(0, 10),
    source: 'api',
  }
}

function mergeWordData(local: Word | null, api: Partial<Word>): Word {
  return {
    word: api.word || local?.word || '',
    phonetic: api.phonetic || local?.phonetic || '',
    definitionEn: api.definitionEn || local?.definitionEn || '',
    definitionCn: local?.definitionCn || '',
    examples: api.examples?.length ? api.examples : local?.examples || [],
    collocations: local?.collocations || [],
    synonyms: api.synonyms?.length ? api.synonyms : local?.synonyms || [],
    antonyms: api.antonyms?.length ? api.antonyms : local?.antonyms || [],
    level: local?.level || '',
    levelLabel: local?.levelLabel || '',
    source: local?.source || 'api',
    createdAt: local?.createdAt || new Date().toISOString(),
  }
}

export async function searchWords(prefix: string): Promise<Word[]> {
  if (!prefix.trim()) return []
  return db.words
    .where('word')
    .startsWithIgnoreCase(prefix.trim())
    .limit(20)
    .toArray()
}
