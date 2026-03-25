# English Word Learner Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a web-based English vocabulary learning app with dictionary lookup, spaced repetition, quizzes, and gamification, deployed on GitHub Pages.

**Architecture:** Three-layer React SPA — UI (React + Tailwind), Services (dictionary, SM-2, quiz, gamification), Data (Dexie.js/IndexedDB). No backend. All data in browser. PWA for offline.

**Tech Stack:** React 18, TypeScript, TailwindCSS, Vite, Dexie.js, Zustand, Vitest, GitHub Pages

**Spec:** `docs/superpowers/specs/2026-03-25-english-word-learner-design.md`

---

## File Map

### Project Config
- Create: `package.json` — dependencies and scripts
- Create: `vite.config.ts` — Vite config with base path for GitHub Pages
- Create: `tsconfig.json` — TypeScript config
- Create: `tsconfig.node.json` — Node-side TS config for Vite
- Create: `index.html` — HTML entry point (with manifest link)

### Data Layer
- Create: `src/types/index.ts` — all TypeScript interfaces (Word, LearningRecord, QuizResult, UserStats, Achievement)
- Create: `src/db/index.ts` — Dexie.js database class with all tables, indexes, and seed data import logic
- Create: `public/dictionary.json` — seed dictionary (~200 common words with CN/EN definitions, phonetics, examples)

### Service Layer
- Create: `src/services/dictionaryService.ts` — hybrid lookup: IndexedDB → Free Dictionary API fallback → cache
- Create: `src/services/learningService.ts` — SM-2 algorithm, mastery calculation, review scheduling
- Create: `src/services/quizService.ts` — quiz session generation (choice/spell/translate), answer validation
- Create: `src/services/gamificationService.ts` — EXP, level, streak, achievement tracking

### Service Tests
- Create: `src/services/__tests__/learningService.test.ts`
- Create: `src/services/__tests__/quizService.test.ts`
- Create: `src/services/__tests__/gamificationService.test.ts`

### Zustand Stores
- Create: `src/stores/useWordStore.ts` — current word, search results, recent queries
- Create: `src/stores/useFavoriteStore.ts` — favorites list, add/remove
- Create: `src/stores/useQuizStore.ts` — quiz session state, current question, score
- Create: `src/stores/useStatsStore.ts` — user stats, achievements, streak

### UI Layer
- Create: `src/main.tsx` — React entry point
- Create: `src/App.tsx` — root layout (three-column + top bar)
- Create: `src/styles/globals.css` — Tailwind directives + custom styles
- Create: `src/hooks/useTheme.ts` — dark mode toggle with localStorage persistence
- Create: `src/components/layout/TopBar.tsx` — stats bar (streak, level, EXP, review count)
- Create: `src/components/layout/LeftPanel.tsx` — favorites list + recent queries
- Create: `src/components/layout/CenterPanel.tsx` — word detail display area
- Create: `src/components/layout/RightPanel.tsx` — search input + action buttons
- Create: `src/components/word/WordCard.tsx` — word, phonetic, definitions
- Create: `src/components/word/ExampleList.tsx` — numbered example sentences
- Create: `src/components/word/TagChips.tsx` — collocations/synonyms/antonyms as chips
- Create: `src/components/quiz/QuizModal.tsx` — quiz overlay container + session summary
- Create: `src/components/quiz/ChoiceQuiz.tsx` — 4-option multiple choice
- Create: `src/components/quiz/SpellQuiz.tsx` — spelling with first-letter hint
- Create: `src/components/quiz/TranslateQuiz.tsx` — type full word, no hints
- Create: `src/components/gamification/LevelBadge.tsx` — level circle display
- Create: `src/components/gamification/StreakDisplay.tsx` — flame + streak count
- Create: `src/components/gamification/ExpBar.tsx` — EXP progress bar
- Create: `src/components/gamification/AchievementToast.tsx` — achievement unlock popup
- Create: `src/components/DataBackup.tsx` — export/import data modal

### Deployment
- Create: `.github/workflows/deploy.yml` — GitHub Actions build & deploy
- Create: `public/manifest.json` — PWA manifest

---

## Task 1: Project Scaffolding

**Files:**
- Create: `package.json`
- Create: `vite.config.ts`
- Create: `tailwind.config.js`
- Create: `postcss.config.js`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `index.html`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/styles/globals.css`

- [ ] **Step 1: Initialize project with Vite**

```bash
cd /Users/wangda/code-repo/learnEnglish
npm create vite@latest . -- --template react-ts
```

Select "Ignore files and continue" if prompted about existing files.

- [ ] **Step 2: Install core dependencies**

```bash
npm install dexie zustand
npm install -D tailwindcss @tailwindcss/vite vitest @testing-library/react @testing-library/jest-dom jsdom
```

- [ ] **Step 3: Configure Tailwind**

Replace `src/index.css` with `src/styles/globals.css` and update the import in `src/main.tsx` from `'./index.css'` to `'./styles/globals.css'`:

```css
@import "tailwindcss";

@custom-variant dark (&.dark);
```

This `@custom-variant` line enables class-based dark mode in Tailwind v4 (required for `dark:` utility classes to work with our `document.documentElement.classList.add('dark')` approach).

Update `vite.config.ts`:

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: '/learnEnglish/',
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: [],
  },
})
```

- [ ] **Step 4: Create minimal App.tsx**

```tsx
function App() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#1a1a2e] text-gray-900 dark:text-gray-100">
      <h1 className="text-2xl font-bold p-4">英语单词学习</h1>
    </div>
  )
}
export default App
```

Update `src/main.tsx`: change the CSS import from `import './index.css'` to `import './styles/globals.css'`. Delete the old `src/index.css` and `src/App.css` files.

- [ ] **Step 5: Verify dev server starts**

```bash
npm run dev
```

Expected: App renders at localhost with "英语单词学习" heading, Tailwind styles applied.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: scaffold Vite + React + TypeScript + Tailwind project"
```

---

## Task 2: TypeScript Types & Dexie.js Database

**Files:**
- Create: `src/types/index.ts`
- Create: `src/db/index.ts`

- [ ] **Step 1: Define all TypeScript interfaces**

Create `src/types/index.ts`:

```ts
export interface Word {
  id?: number
  word: string
  phonetic: string
  definitionEn: string
  definitionCn: string
  examples: string[]
  collocations: string[]
  synonyms: string[]
  antonyms: string[]
  source: 'local' | 'api'
  createdAt: string
}

export interface Favorite {
  id?: number
  wordId: number
  addedAt: string
}

export interface LearningRecord {
  id?: number
  wordId: number
  easeFactor: number
  interval: number
  repetitions: number
  mastery: number
  nextReviewAt: string
  lastReviewedAt: string
}

export interface QuizResult {
  id?: number
  wordId: number
  quizType: 'choice' | 'spell' | 'translate'
  isCorrect: boolean
  sessionId: string
  answeredAt: string
}

export interface UserStats {
  id: number
  totalWordsLearned: number
  streakDays: number
  lastStudyDate: string
  exp: number
  level: number
}

export interface Achievement {
  id?: number
  type: string
  name: string
  description: string
  targetValue: number
  currentValue: number
  unlockedAt: string | null
}

export type QuizType = 'choice' | 'spell' | 'translate'
```

- [ ] **Step 2: Create Dexie.js database class**

Create `src/db/index.ts`:

```ts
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
  const wordCount = await db.words.count()
  if (wordCount > 0) return false

  const response = await fetch(import.meta.env.BASE_URL + 'dictionary.json')
  const words: Word[] = await response.json()
  await db.words.bulkAdd(words)
  return true
}
```

- [ ] **Step 3: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: No errors.

- [ ] **Step 4: Commit**

```bash
git add src/types/index.ts src/db/index.ts
git commit -m "feat: add TypeScript types and Dexie.js database schema"
```

---

## Task 3: Seed Dictionary Data

**Files:**
- Create: `public/dictionary.json`

- [ ] **Step 1: Create seed dictionary with ~200 common words**

Create `public/dictionary.json` with an array of Word objects. Each entry must have: `word`, `phonetic`, `definitionCn`, `definitionEn`, `examples` (3+), `collocations`, `synonyms`, `antonyms`, `source: "local"`, `createdAt`.

Include words across difficulty levels: basic (apple, book, cat), intermediate (achieve, develop, significant), advanced (ubiquitous, ephemeral, pragmatic).

Example entry:
```json
{
  "word": "apple",
  "phonetic": "/ˈæp.əl/",
  "definitionEn": "a round fruit with firm white flesh and a green, red, or yellow skin",
  "definitionCn": "苹果",
  "examples": [
    "I eat an apple every morning for breakfast.",
    "She picked a ripe apple from the tree.",
    "Apple pie is a classic American dessert."
  ],
  "collocations": ["apple pie", "apple juice", "apple tree", "apple sauce"],
  "synonyms": [],
  "antonyms": [],
  "source": "local",
  "createdAt": "2026-03-25T00:00:00.000Z"
}
```

Generate at least 200 entries covering common vocabulary. This is development seed data — production would use the full ECDICT build script.

- [ ] **Step 2: Verify JSON is valid**

```bash
node -e "const d = require('./public/dictionary.json'); console.log(d.length + ' words loaded')"
```

Expected: `200 words loaded` (or however many were created).

- [ ] **Step 3: Commit**

```bash
git add public/dictionary.json
git commit -m "feat: add seed dictionary with 200 common English words"
```

---

## Task 4: Service Layer — Learning Service (SM-2)

**Files:**
- Create: `src/services/learningService.ts`
- Create: `src/services/__tests__/learningService.test.ts`

- [ ] **Step 1: Write tests for SM-2 algorithm**

Create `src/services/__tests__/learningService.test.ts`:

```ts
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
    expect(result.interval).toBe(15) // round(6 * 2.5)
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
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npx vitest run src/services/__tests__/learningService.test.ts
```

Expected: FAIL — module not found.

- [ ] **Step 3: Implement learning service**

Create `src/services/learningService.ts`:

```ts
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
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx vitest run src/services/__tests__/learningService.test.ts
```

Expected: All tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/services/learningService.ts src/services/__tests__/learningService.test.ts
git commit -m "feat: implement SM-2 spaced repetition learning service with tests"
```

---

## Task 5: Service Layer — Gamification Service

**Files:**
- Create: `src/services/gamificationService.ts`
- Create: `src/services/__tests__/gamificationService.test.ts`

- [ ] **Step 1: Write tests**

Create `src/services/__tests__/gamificationService.test.ts`:

```ts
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
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npx vitest run src/services/__tests__/gamificationService.test.ts
```

Expected: FAIL.

- [ ] **Step 3: Implement gamification service**

Create `src/services/gamificationService.ts`:

```ts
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
    // daily streak bonus
    updates.exp = stats.exp + EXP_VALUES.streak_bonus
    updates.level = calculateLevel(updates.exp)
  }

  await db.userStats.update(1, updates)
  return { ...stats, ...updates }
}

export async function incrementWordsLearned(): Promise<void> {
  const stats = await db.userStats.get(1)
  if (!stats) return
  await db.userStats.update(1, { totalWordsLearned: stats.totalWordsLearned + 1 })
}

export async function recordQuizCompletion(totalQuestions: number, correctCount: number): Promise<void> {
  // Handle first_quiz achievement
  const firstQuiz = await db.achievements.where('type').equals('first_quiz').first()
  if (firstQuiz && !firstQuiz.unlockedAt) {
    await db.achievements.update(firstQuiz.id!, { currentValue: 1, unlockedAt: new Date().toISOString() })
  }
  // Handle perfect_quiz achievement
  if (correctCount === totalQuestions && totalQuestions > 0) {
    const perfectQuiz = await db.achievements.where('type').equals('perfect_quiz').first()
    if (perfectQuiz && !perfectQuiz.unlockedAt) {
      await db.achievements.update(perfectQuiz.id!, { currentValue: 1, unlockedAt: new Date().toISOString() })
    }
  }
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
        currentValue = await db.learningRecords.where('mastery').aboveOrEqual(5).count()
        break
      }
      // first_quiz and perfect_quiz are handled separately at quiz completion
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
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx vitest run src/services/__tests__/gamificationService.test.ts
```

Expected: All PASS.

- [ ] **Step 5: Commit**

```bash
git add src/services/gamificationService.ts src/services/__tests__/gamificationService.test.ts
git commit -m "feat: implement gamification service (EXP, levels, streaks, achievements)"
```

---

## Task 6: Service Layer — Dictionary & Quiz Services

**Files:**
- Create: `src/services/dictionaryService.ts`
- Create: `src/services/quizService.ts`
- Create: `src/services/__tests__/quizService.test.ts`

- [ ] **Step 1: Implement dictionary service**

Create `src/services/dictionaryService.ts`:

```ts
import { db } from '../db'
import type { Word } from '../types'

const API_BASE = 'https://api.dictionaryapi.dev/api/v2/entries/en'

export async function lookupWord(query: string): Promise<Word | null> {
  const normalized = query.trim().toLowerCase()
  if (!normalized) return null

  // 1. Check local DB
  const local = await db.words.where('word').equalsIgnoreCase(normalized).first()
  if (local && local.examples.length >= 3) return local

  // 2. Try API
  try {
    const apiData = await fetchFromAPI(normalized)
    if (apiData) {
      const merged = mergeWordData(local || null, apiData)
      if (local?.id) {
        await db.words.update(local.id, merged)
        return { ...merged, id: local.id }
      } else {
        const id = await db.words.add(merged)
        return { ...merged, id }
      }
    }
  } catch {
    // API failed, fall through
  }

  // 3. Return local data if available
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
```

- [ ] **Step 2: Write quiz service tests**

Create `src/services/__tests__/quizService.test.ts`:

```ts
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
```

- [ ] **Step 3: Run quiz tests to verify they fail**

```bash
npx vitest run src/services/__tests__/quizService.test.ts
```

Expected: FAIL.

- [ ] **Step 4: Implement quiz service**

Create `src/services/quizService.ts`:

```ts
import { db } from '../db'
import type { Word, QuizType } from '../types'

export interface QuizQuestion {
  wordId: number
  word: string
  definitionCn: string
  quizType: QuizType
  options?: string[] // for choice quiz
  hint?: string // for spell quiz (first letter)
}

export function generateDistractors(correctWord: string, wordPool: Word[]): string[] {
  const candidates = wordPool
    .filter(w => w.word !== correctWord)
    .map(w => w.word)
  const shuffled = candidates.sort(() => Math.random() - 0.5)
  return shuffled.slice(0, 3)
}

export function validateSpelling(input: string, correct: string): boolean {
  return input.trim().toLowerCase() === correct.trim().toLowerCase()
}

export async function generateQuizSession(count: number = 10): Promise<QuizQuestion[]> {
  // Priority: due-for-review words first, then random favorites
  const today = new Date().toISOString().split('T')[0]
  const dueRecords = await db.learningRecords
    .where('nextReviewAt')
    .belowOrEqual(today)
    .toArray()

  const dueWordIds = dueRecords.map(r => r.wordId)
  let selectedWordIds = dueWordIds.slice(0, count)

  // Fill remaining from favorites
  if (selectedWordIds.length < count) {
    const favorites = await db.favorites.toArray()
    const favWordIds = favorites
      .map(f => f.wordId)
      .filter(id => !selectedWordIds.includes(id))
    selectedWordIds.push(...favWordIds.slice(0, count - selectedWordIds.length))
  }

  // Fill remaining from any learned words
  if (selectedWordIds.length < count) {
    const allRecords = await db.learningRecords.toArray()
    const allIds = allRecords
      .map(r => r.wordId)
      .filter(id => !selectedWordIds.includes(id))
    selectedWordIds.push(...allIds.slice(0, count - selectedWordIds.length))
  }

  if (selectedWordIds.length === 0) return []

  const words = await db.words.where('id').anyOf(selectedWordIds).toArray()
  const allWords = await db.words.limit(100).toArray() // pool for distractors
  const quizTypes: QuizType[] = ['choice', 'spell', 'translate']

  return words.map(word => {
    const quizType = quizTypes[Math.floor(Math.random() * quizTypes.length)]
    const question: QuizQuestion = {
      wordId: word.id!,
      word: word.word,
      definitionCn: word.definitionCn,
      quizType,
    }

    if (quizType === 'choice') {
      const distractors = generateDistractors(word.word, allWords)
      question.options = [word.word, ...distractors].sort(() => Math.random() - 0.5)
    } else if (quizType === 'spell') {
      question.hint = word.word[0].toUpperCase()
    }

    return question
  })
}
```

- [ ] **Step 5: Run all service tests**

```bash
npx vitest run src/services/__tests__/
```

Expected: All PASS.

- [ ] **Step 6: Commit**

```bash
git add src/services/dictionaryService.ts src/services/quizService.ts src/services/__tests__/quizService.test.ts
git commit -m "feat: implement dictionary service (hybrid lookup) and quiz service"
```

---

## Task 7: Zustand Stores

**Files:**
- Create: `src/stores/useWordStore.ts`
- Create: `src/stores/useFavoriteStore.ts`
- Create: `src/stores/useQuizStore.ts`
- Create: `src/stores/useStatsStore.ts`

- [ ] **Step 1: Create word store**

Create `src/stores/useWordStore.ts`:

```ts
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
  setCurrentWord: (word: Word) => void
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

  setCurrentWord: (word: Word) => set({ currentWord: word, error: null }),
}))
```

- [ ] **Step 2: Create favorite store**

Create `src/stores/useFavoriteStore.ts`:

```ts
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
```

- [ ] **Step 3: Create quiz store**

Create `src/stores/useQuizStore.ts`:

```ts
import { create } from 'zustand'
import { db } from '../db'
import type { QuizType } from '../types'
import { generateQuizSession, validateSpelling, type QuizQuestion } from '../services/quizService'
import { reviewWord } from '../services/learningService'
import { addExp, recordQuizCompletion } from '../services/gamificationService'

interface QuizStore {
  isActive: boolean
  questions: QuizQuestion[]
  currentIndex: number
  score: number
  sessionId: string
  lastAnswerCorrect: boolean | null
  isFinished: boolean
  startQuiz: () => Promise<void>
  answerQuestion: (answer: string) => Promise<boolean>
  nextQuestion: () => void
  endQuiz: () => void
}

export const useQuizStore = create<QuizStore>((set, get) => ({
  isActive: false,
  questions: [],
  currentIndex: 0,
  score: 0,
  sessionId: '',
  lastAnswerCorrect: null,
  isFinished: false,

  startQuiz: async () => {
    const questions = await generateQuizSession(10)
    if (questions.length === 0) return
    set({
      isActive: true,
      questions,
      currentIndex: 0,
      score: 0,
      sessionId: crypto.randomUUID(),
      lastAnswerCorrect: null,
      isFinished: false,
    })
  },

  answerQuestion: async (answer: string) => {
    const { questions, currentIndex, sessionId, score } = get()
    const question = questions[currentIndex]
    if (!question) return false

    const isCorrect = validateSpelling(answer, question.word)

    await db.quizHistory.add({
      wordId: question.wordId,
      quizType: question.quizType,
      isCorrect,
      sessionId,
      answeredAt: new Date().toISOString(),
    })

    await reviewWord(question.wordId, isCorrect ? 4 : 1)

    if (isCorrect) {
      await addExp('quiz_correct')
    }

    set({
      score: isCorrect ? score + 1 : score,
      lastAnswerCorrect: isCorrect,
    })

    return isCorrect
  },

  nextQuestion: () => {
    const { currentIndex, questions } = get()
    if (currentIndex + 1 >= questions.length) {
      set({ isFinished: true })
    } else {
      set({ currentIndex: currentIndex + 1, lastAnswerCorrect: null })
    }
  },

  endQuiz: async () => {
    const { questions, score } = get()
    await recordQuizCompletion(questions.length, score)
    set({
      isActive: false,
      questions: [],
      currentIndex: 0,
      score: 0,
      lastAnswerCorrect: null,
      isFinished: false,
    })
  },
}))
```

- [ ] **Step 4: Create stats store**

Create `src/stores/useStatsStore.ts`:

```ts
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
```

- [ ] **Step 5: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: No errors.

- [ ] **Step 6: Commit**

```bash
git add src/stores/
git commit -m "feat: add Zustand stores for word, favorites, quiz, and stats"
```

---

## Task 8: UI — Theme Hook & App Shell

**Files:**
- Create: `src/hooks/useTheme.ts`
- Modify: `src/App.tsx`
- Modify: `src/styles/globals.css`

- [ ] **Step 1: Create theme hook**

Create `src/hooks/useTheme.ts`:

```ts
import { useEffect, useState } from 'react'

export function useTheme() {
  const [isDark, setIsDark] = useState(() => {
    return localStorage.getItem('theme') === 'dark'
  })

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }, [isDark])

  return { isDark, toggle: () => setIsDark(d => !d) }
}
```

- [ ] **Step 2: Update globals.css with custom styles**

Update `src/styles/globals.css`:

```css
@import "tailwindcss";

body {
  @apply bg-gray-50 text-gray-900 dark:bg-[#1a1a2e] dark:text-gray-100;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

/* Scrollbar styling */
::-webkit-scrollbar {
  width: 6px;
}
::-webkit-scrollbar-track {
  @apply bg-transparent;
}
::-webkit-scrollbar-thumb {
  @apply bg-gray-300 dark:bg-gray-600 rounded-full;
}

/* Card hover animation */
.card-hover {
  @apply transition-all duration-200 ease-in-out;
}
.card-hover:hover {
  @apply shadow-md -translate-y-0.5;
}
```

- [ ] **Step 3: Build App.tsx shell with three-column layout**

Update `src/App.tsx`:

```tsx
import { useEffect, useState } from 'react'
import { initializeDB, importDictionary } from './db'
import { useTheme } from './hooks/useTheme'
import { useStatsStore } from './stores/useStatsStore'
import { useFavoriteStore } from './stores/useFavoriteStore'
import TopBar from './components/layout/TopBar'
import LeftPanel from './components/layout/LeftPanel'
import CenterPanel from './components/layout/CenterPanel'
import RightPanel from './components/layout/RightPanel'
import QuizModal from './components/quiz/QuizModal'
import AchievementToast from './components/gamification/AchievementToast'

function App() {
  const { isDark, toggle } = useTheme()
  const [dbReady, setDbReady] = useState(false)
  const [importProgress, setImportProgress] = useState<string | null>(null)
  const loadStats = useStatsStore(s => s.loadStats)
  const loadAchievements = useStatsStore(s => s.loadAchievements)
  const updateDueCount = useStatsStore(s => s.updateDueCount)
  const loadFavorites = useFavoriteStore(s => s.loadFavorites)

  useEffect(() => {
    async function init() {
      setImportProgress('正在初始化数据库...')
      await initializeDB()
      setImportProgress('正在加载词库...')
      await importDictionary()
      await loadStats()
      await loadAchievements()
      await updateDueCount()
      await loadFavorites()
      setImportProgress(null)
      setDbReady(true)
    }
    init()
  }, [])

  if (!dbReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-[#1a1a2e]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">{importProgress || '加载中...'}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <TopBar isDark={isDark} onToggleTheme={toggle} />
      <div className="flex flex-1 overflow-hidden">
        <LeftPanel />
        <CenterPanel />
        <RightPanel />
      </div>
      <QuizModal />
      <AchievementToast />
    </div>
  )
}

export default App
```

- [ ] **Step 4: Create placeholder components**

Create minimal placeholder versions of all layout components so the app compiles. Each returns a simple `<div>` with its name:

`src/components/layout/TopBar.tsx`:
```tsx
export default function TopBar({ isDark, onToggleTheme }: { isDark: boolean; onToggleTheme: () => void }) {
  return <div className="h-14 border-b border-gray-200 dark:border-gray-700 px-4 flex items-center">TopBar placeholder</div>
}
```

`src/components/layout/LeftPanel.tsx`:
```tsx
export default function LeftPanel() {
  return <div className="w-60 border-r border-gray-200 dark:border-gray-700 p-4">LeftPanel placeholder</div>
}
```

`src/components/layout/CenterPanel.tsx`:
```tsx
export default function CenterPanel() {
  return <div className="flex-1 p-6">CenterPanel placeholder</div>
}
```

`src/components/layout/RightPanel.tsx`:
```tsx
export default function RightPanel() {
  return <div className="w-72 border-l border-gray-200 dark:border-gray-700 p-4">RightPanel placeholder</div>
}
```

`src/components/quiz/QuizModal.tsx`:
```tsx
export default function QuizModal() { return null }
```

`src/components/gamification/AchievementToast.tsx`:
```tsx
export default function AchievementToast() { return null }
```

- [ ] **Step 5: Verify app renders in browser**

```bash
npm run dev
```

Expected: Three-column layout with placeholders, loading screen shows briefly then main layout appears.

- [ ] **Step 6: Commit**

```bash
git add src/
git commit -m "feat: add app shell with three-column layout, theme hook, and DB initialization"
```

---

## Task 9: UI — TopBar Component

**Files:**
- Modify: `src/components/layout/TopBar.tsx`
- Create: `src/components/gamification/LevelBadge.tsx`
- Create: `src/components/gamification/StreakDisplay.tsx`
- Create: `src/components/gamification/ExpBar.tsx`

- [ ] **Step 1: Implement gamification display components**

`src/components/gamification/LevelBadge.tsx`:
```tsx
export default function LevelBadge({ level }: { level: number }) {
  return (
    <div className="flex items-center gap-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full text-sm font-medium">
      <span>Lv.{level}</span>
    </div>
  )
}
```

`src/components/gamification/StreakDisplay.tsx`:
```tsx
export default function StreakDisplay({ days }: { days: number }) {
  return (
    <div className="flex items-center gap-1 text-orange-500 text-sm font-medium">
      <span>🔥</span>
      <span>连续{days}天</span>
    </div>
  )
}
```

`src/components/gamification/ExpBar.tsx`:
```tsx
import { expForLevel } from '../../services/gamificationService'

export default function ExpBar({ exp, level }: { exp: number; level: number }) {
  const currentLevelExp = expForLevel(level)
  const nextLevelExp = expForLevel(level + 1)
  const progress = nextLevelExp > currentLevelExp
    ? ((exp - currentLevelExp) / (nextLevelExp - currentLevelExp)) * 100
    : 100

  return (
    <div className="flex items-center gap-2">
      <div className="w-24 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-500 rounded-full transition-all duration-300"
          style={{ width: `${Math.min(100, progress)}%` }}
        />
      </div>
      <span className="text-xs text-gray-500 dark:text-gray-400">{exp} EXP</span>
    </div>
  )
}
```

- [ ] **Step 2: Implement full TopBar**

Update `src/components/layout/TopBar.tsx`:

```tsx
import { useStatsStore } from '../../stores/useStatsStore'
import LevelBadge from '../gamification/LevelBadge'
import StreakDisplay from '../gamification/StreakDisplay'
import ExpBar from '../gamification/ExpBar'

interface TopBarProps {
  isDark: boolean
  onToggleTheme: () => void
}

export default function TopBar({ isDark, onToggleTheme }: TopBarProps) {
  const stats = useStatsStore(s => s.stats)
  const dueReviewCount = useStatsStore(s => s.dueReviewCount)

  return (
    <header className="h-14 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-[#16213e] px-4 flex items-center justify-between shrink-0">
      <div className="flex items-center gap-4">
        <h1 className="text-lg font-bold">📖 英语单词学习</h1>
        {stats && (
          <>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              已学 <span className="font-medium text-gray-900 dark:text-gray-100">{stats.totalWordsLearned}</span> 词
            </span>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              待复习 <span className="font-medium text-orange-500">{dueReviewCount}</span> 词
            </span>
          </>
        )}
      </div>
      <div className="flex items-center gap-4">
        {stats && (
          <>
            <StreakDisplay days={stats.streakDays} />
            <LevelBadge level={stats.level} />
            <ExpBar exp={stats.exp} level={stats.level} />
          </>
        )}
        <button
          onClick={onToggleTheme}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          title={isDark ? '切换亮色模式' : '切换暗色模式'}
        >
          {isDark ? '☀️' : '🌙'}
        </button>
      </div>
    </header>
  )
}
```

- [ ] **Step 3: Verify in browser**

```bash
npm run dev
```

Expected: Top bar shows with stats, streak, level, EXP bar, and theme toggle.

- [ ] **Step 4: Commit**

```bash
git add src/components/layout/TopBar.tsx src/components/gamification/
git commit -m "feat: implement TopBar with level, streak, EXP display and theme toggle"
```

---

## Task 10: UI — RightPanel (Search & Actions)

**Files:**
- Modify: `src/components/layout/RightPanel.tsx`

- [ ] **Step 1: Implement RightPanel with search and actions**

Update `src/components/layout/RightPanel.tsx`:

```tsx
import { useState } from 'react'
import { useWordStore } from '../../stores/useWordStore'
import { useFavoriteStore } from '../../stores/useFavoriteStore'
import { useQuizStore } from '../../stores/useQuizStore'
import { useStatsStore } from '../../stores/useStatsStore'
import { startLearningWord } from '../../services/learningService'
import { addExp, recordStudyActivity, incrementWordsLearned } from '../../services/gamificationService'
import { db } from '../../db'

export default function RightPanel() {
  const [query, setQuery] = useState('')
  const { currentWord, isLoading, error, lookup } = useWordStore()
  const { isFavorite, addFavorite, removeFavorite } = useFavoriteStore()
  const startQuiz = useQuizStore(s => s.startQuiz)
  const { onStudyAction, updateDueCount, dueReviewCount } = useStatsStore()

  const handleSearch = async () => {
    if (!query.trim()) return
    await lookup(query.trim())
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch()
  }

  const handleFavoriteToggle = async () => {
    if (!currentWord?.id) return
    if (isFavorite(currentWord.id)) {
      await removeFavorite(currentWord.id)
    } else {
      await addFavorite(currentWord.id)
    }
  }

  const handleStartLearning = async () => {
    if (!currentWord?.id) return
    const isNew = !(await db.learningRecords.where('wordId').equals(currentWord.id).first())
    await startLearningWord(currentWord.id)
    if (isNew) {
      await addExp('learn')
      await incrementWordsLearned()
    }
    await recordStudyActivity()
    await onStudyAction()
    await updateDueCount()
  }

  const handleStartQuiz = async () => {
    await startQuiz()
  }

  const wordIsFav = currentWord?.id ? isFavorite(currentWord.id) : false

  return (
    <aside className="w-72 border-l border-gray-200 dark:border-gray-700 bg-white dark:bg-[#16213e] p-4 flex flex-col gap-4 shrink-0">
      {/* Search */}
      <div>
        <label className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1 block">查询单词</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="输入英文单词..."
            className="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={handleSearch}
            disabled={isLoading}
            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
          >
            {isLoading ? '...' : '查询'}
          </button>
        </div>
        {error && <p className="text-sm text-red-500 mt-1">{error}</p>}
      </div>

      {/* Actions for current word */}
      {currentWord && (
        <div className="flex flex-col gap-2">
          <button
            onClick={handleFavoriteToggle}
            className={`w-full py-2 rounded-lg text-sm font-medium transition-colors ${
              wordIsFav
                ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 hover:bg-yellow-200 dark:hover:bg-yellow-900/50'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            {wordIsFav ? '⭐ 已收藏' : '☆ 收藏单词'}
          </button>
          <button
            onClick={handleStartLearning}
            className="w-full py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg text-sm font-medium transition-colors"
          >
            📚 开始学习
          </button>
        </div>
      )}

      <hr className="border-gray-200 dark:border-gray-700" />

      {/* Mastery display */}
      {currentWord && (
        <div className="text-sm text-gray-600 dark:text-gray-400">
          <p>掌握度: {'★'.repeat(0)}{'☆'.repeat(5)}</p>
          <p className="mt-1">下次复习: 未开始学习</p>
        </div>
      )}

      <hr className="border-gray-200 dark:border-gray-700" />

      {/* Quiz & Review */}
      <div className="flex flex-col gap-2 mt-auto">
        <button
          onClick={handleStartQuiz}
          className="w-full py-3 bg-purple-500 hover:bg-purple-600 text-white rounded-lg text-sm font-medium transition-colors"
        >
          🧪 开始测验
        </button>
        <button
          onClick={handleStartQuiz}
          className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-sm font-medium transition-colors"
        >
          📈 今日复习 ({dueReviewCount})
        </button>
      </div>
    </aside>
  )
}
```

- [ ] **Step 2: Verify in browser**

Expected: Right panel with search input, action buttons, mastery display.

- [ ] **Step 3: Commit**

```bash
git add src/components/layout/RightPanel.tsx
git commit -m "feat: implement RightPanel with search, favorites, and quiz buttons"
```

---

## Task 11: UI — CenterPanel & Word Display Components

**Files:**
- Modify: `src/components/layout/CenterPanel.tsx`
- Create: `src/components/word/WordCard.tsx`
- Create: `src/components/word/ExampleList.tsx`
- Create: `src/components/word/TagChips.tsx`

- [ ] **Step 1: Create WordCard component**

`src/components/word/WordCard.tsx`:
```tsx
import type { Word } from '../../types'

export default function WordCard({ word }: { word: Word }) {
  return (
    <div className="mb-6">
      <h2 className="text-3xl font-bold">{word.word}</h2>
      {word.phonetic && (
        <p className="text-gray-500 dark:text-gray-400 mt-1">{word.phonetic}</p>
      )}
      <div className="mt-4 space-y-2">
        {word.definitionCn && (
          <div className="flex items-start gap-2">
            <span className="text-xs bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-1.5 py-0.5 rounded font-medium shrink-0">中</span>
            <p>{word.definitionCn}</p>
          </div>
        )}
        {word.definitionEn && (
          <div className="flex items-start gap-2">
            <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-1.5 py-0.5 rounded font-medium shrink-0">EN</span>
            <p className="text-gray-700 dark:text-gray-300">{word.definitionEn}</p>
          </div>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create ExampleList component**

`src/components/word/ExampleList.tsx`:
```tsx
export default function ExampleList({ examples }: { examples: string[] }) {
  if (!examples.length) return null
  return (
    <div className="mb-6">
      <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">📝 例句</h3>
      <ol className="space-y-2">
        {examples.map((ex, i) => (
          <li key={i} className="flex gap-2 text-sm">
            <span className="text-gray-400 shrink-0">{i + 1}.</span>
            <span className="text-gray-700 dark:text-gray-300">{ex}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
```

- [ ] **Step 3: Create TagChips component**

`src/components/word/TagChips.tsx`:
```tsx
interface TagChipsProps {
  label: string
  icon: string
  items: string[]
  color: 'blue' | 'green' | 'red'
}

const colorMap = {
  blue: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300',
  green: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300',
  red: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300',
}

export default function TagChips({ label, icon, items, color }: TagChipsProps) {
  if (!items.length) return null
  return (
    <div className="mb-4">
      <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">{icon} {label}</h3>
      <div className="flex flex-wrap gap-2">
        {items.map((item, i) => (
          <span key={i} className={`px-2 py-1 rounded-full text-xs font-medium ${colorMap[color]}`}>
            {item}
          </span>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Implement CenterPanel**

Update `src/components/layout/CenterPanel.tsx`:

```tsx
import { useWordStore } from '../../stores/useWordStore'
import WordCard from '../word/WordCard'
import ExampleList from '../word/ExampleList'
import TagChips from '../word/TagChips'

export default function CenterPanel() {
  const currentWord = useWordStore(s => s.currentWord)

  if (!currentWord) {
    return (
      <main className="flex-1 flex items-center justify-center p-6 bg-gray-50 dark:bg-[#1a1a2e]">
        <div className="text-center text-gray-400 dark:text-gray-500">
          <p className="text-5xl mb-4">📖</p>
          <p className="text-lg">输入一个单词开始学习</p>
          <p className="text-sm mt-2">在右侧搜索框中输入英文单词</p>
        </div>
      </main>
    )
  }

  return (
    <main className="flex-1 overflow-y-auto p-6 bg-gray-50 dark:bg-[#1a1a2e]">
      <div className="max-w-2xl mx-auto">
        <WordCard word={currentWord} />
        <ExampleList examples={currentWord.examples} />
        <TagChips label="搭配" icon="🔗" items={currentWord.collocations} color="blue" />
        <TagChips label="同义词" icon="≈" items={currentWord.synonyms} color="green" />
        <TagChips label="反义词" icon="≠" items={currentWord.antonyms} color="red" />
      </div>
    </main>
  )
}
```

- [ ] **Step 5: Verify word lookup works end-to-end in browser**

Type a word in the search box, press Enter. Word card should display with definitions, examples, and tags.

- [ ] **Step 6: Commit**

```bash
git add src/components/layout/CenterPanel.tsx src/components/word/
git commit -m "feat: implement CenterPanel with WordCard, ExampleList, and TagChips"
```

---

## Task 12: UI — LeftPanel (Favorites & Recent)

**Files:**
- Modify: `src/components/layout/LeftPanel.tsx`

- [ ] **Step 1: Implement LeftPanel**

Update `src/components/layout/LeftPanel.tsx`:

```tsx
import { useWordStore } from '../../stores/useWordStore'
import { useFavoriteStore } from '../../stores/useFavoriteStore'

export default function LeftPanel() {
  const { recentWords, setCurrentWord } = useWordStore()
  const { favorites } = useFavoriteStore()

  return (
    <aside className="w-60 border-r border-gray-200 dark:border-gray-700 bg-white dark:bg-[#16213e] flex flex-col shrink-0 overflow-hidden">
      {/* Favorites */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-3 pb-1">
          <h2 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
            ⭐ 生词本 ({favorites.length})
          </h2>
        </div>
        <div className="px-2">
          {favorites.length === 0 && (
            <p className="text-xs text-gray-400 dark:text-gray-500 px-2 py-3">
              还没有收藏单词
            </p>
          )}
          {favorites.map(fav => fav.word && (
            <button
              key={fav.id}
              onClick={() => setCurrentWord(fav.word!)}
              className="w-full text-left px-2 py-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-sm truncate"
            >
              {fav.word.word}
            </button>
          ))}
        </div>
      </div>

      {/* Divider */}
      <hr className="border-gray-200 dark:border-gray-700" />

      {/* Recent Queries */}
      <div className="max-h-48 overflow-y-auto">
        <div className="p-3 pb-1">
          <h2 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
            🕒 最近查询
          </h2>
        </div>
        <div className="px-2 pb-2">
          {recentWords.length === 0 && (
            <p className="text-xs text-gray-400 dark:text-gray-500 px-2 py-3">
              还没有查询记录
            </p>
          )}
          {recentWords.map(word => (
            <button
              key={word.id}
              onClick={() => setCurrentWord(word)}
              className="w-full text-left px-2 py-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-sm truncate text-gray-600 dark:text-gray-400"
            >
              {word.word}
            </button>
          ))}
        </div>
      </div>
    </aside>
  )
}
```

- [ ] **Step 2: Verify in browser**

Expected: Left panel shows empty favorites and recent queries. After searching words, recent list populates. After favoriting, word appears in favorites section.

- [ ] **Step 3: Commit**

```bash
git add src/components/layout/LeftPanel.tsx
git commit -m "feat: implement LeftPanel with favorites and recent queries list"
```

---

## Task 13: UI — Quiz Modal

**Files:**
- Modify: `src/components/quiz/QuizModal.tsx`
- Create: `src/components/quiz/ChoiceQuiz.tsx`
- Create: `src/components/quiz/SpellQuiz.tsx`
- Create: `src/components/quiz/TranslateQuiz.tsx`

- [ ] **Step 1: Create ChoiceQuiz component**

`src/components/quiz/ChoiceQuiz.tsx`:
```tsx
import type { QuizQuestion } from '../../services/quizService'

interface Props {
  question: QuizQuestion
  onAnswer: (answer: string) => void
  disabled: boolean
}

export default function ChoiceQuiz({ question, onAnswer, disabled }: Props) {
  return (
    <div>
      <p className="text-lg mb-6 text-center">
        <span className="text-gray-500 dark:text-gray-400">"{question.definitionCn}"</span>
        <br />
        <span className="text-sm text-gray-400 dark:text-gray-500">的英文是？</span>
      </p>
      <div className="grid grid-cols-2 gap-3">
        {question.options?.map((option, i) => (
          <button
            key={i}
            onClick={() => onAnswer(option)}
            disabled={disabled}
            className="px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:border-blue-400 transition-colors text-sm font-medium disabled:opacity-50"
          >
            {String.fromCharCode(65 + i)}. {option}
          </button>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create SpellQuiz component**

`src/components/quiz/SpellQuiz.tsx`:
```tsx
import { useState } from 'react'
import type { QuizQuestion } from '../../services/quizService'

interface Props {
  question: QuizQuestion
  onAnswer: (answer: string) => void
  disabled: boolean
}

export default function SpellQuiz({ question, onAnswer, disabled }: Props) {
  const [input, setInput] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (input.trim()) onAnswer(input.trim())
  }

  return (
    <div>
      <p className="text-lg mb-2 text-center">
        <span className="text-gray-500 dark:text-gray-400">"{question.definitionCn}"</span>
      </p>
      <p className="text-sm text-center text-gray-400 dark:text-gray-500 mb-6">
        提示: 首字母为 <span className="font-bold text-blue-500">{question.hint}</span>
      </p>
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          disabled={disabled}
          placeholder="输入单词..."
          autoFocus
          className="flex-1 px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-center text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          disabled={disabled || !input.trim()}
          className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
        >
          确认
        </button>
      </form>
    </div>
  )
}
```

- [ ] **Step 3: Create TranslateQuiz component**

`src/components/quiz/TranslateQuiz.tsx`:
```tsx
import { useState } from 'react'
import type { QuizQuestion } from '../../services/quizService'

interface Props {
  question: QuizQuestion
  onAnswer: (answer: string) => void
  disabled: boolean
}

export default function TranslateQuiz({ question, onAnswer, disabled }: Props) {
  const [input, setInput] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (input.trim()) onAnswer(input.trim())
  }

  return (
    <div>
      <p className="text-lg mb-2 text-center">
        <span className="text-gray-500 dark:text-gray-400">"{question.definitionCn}"</span>
      </p>
      <p className="text-sm text-center text-gray-400 dark:text-gray-500 mb-6">
        请输入对应的英文单词（无提示）
      </p>
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          disabled={disabled}
          placeholder="输入单词..."
          autoFocus
          className="flex-1 px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-center text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          disabled={disabled || !input.trim()}
          className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
        >
          确认
        </button>
      </form>
    </div>
  )
}
```

- [ ] **Step 4: Implement QuizModal container**

Update `src/components/quiz/QuizModal.tsx`:

```tsx
import { useQuizStore } from '../../stores/useQuizStore'
import { useStatsStore } from '../../stores/useStatsStore'
import ChoiceQuiz from './ChoiceQuiz'
import SpellQuiz from './SpellQuiz'
import TranslateQuiz from './TranslateQuiz'

export default function QuizModal() {
  const {
    isActive, questions, currentIndex, score,
    lastAnswerCorrect, isFinished,
    answerQuestion, nextQuestion, endQuiz,
  } = useQuizStore()
  const onStudyAction = useStatsStore(s => s.onStudyAction)

  if (!isActive) return null

  const question = questions[currentIndex]
  const total = questions.length
  const disabled = lastAnswerCorrect !== null

  const handleAnswer = async (answer: string) => {
    await answerQuestion(answer)
    await onStudyAction()
  }

  const handleFinish = () => {
    endQuiz()
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-[#16213e] rounded-2xl shadow-xl w-full max-w-lg mx-4 p-6">
        {isFinished ? (
          /* Session Summary */
          <div className="text-center">
            <p className="text-4xl mb-4">🎉</p>
            <h2 className="text-xl font-bold mb-2">测验完成！</h2>
            <p className="text-3xl font-bold text-blue-500 mb-2">{score}/{total}</p>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              正确率 {total > 0 ? Math.round((score / total) * 100) : 0}%
            </p>
            <button
              onClick={handleFinish}
              className="px-8 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors"
            >
              完成
            </button>
          </div>
        ) : (
          <>
            {/* Progress */}
            <div className="flex items-center justify-between mb-6">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                第 {currentIndex + 1}/{total} 题
              </span>
              <span className="text-sm font-medium text-green-500">
                ✓ {score}
              </span>
            </div>

            {/* Progress bar */}
            <div className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full mb-6">
              <div
                className="h-full bg-blue-500 rounded-full transition-all duration-300"
                style={{ width: `${((currentIndex + 1) / total) * 100}%` }}
              />
            </div>

            {/* Question */}
            {question?.quizType === 'choice' && (
              <ChoiceQuiz question={question} onAnswer={handleAnswer} disabled={disabled} />
            )}
            {question?.quizType === 'spell' && (
              <SpellQuiz question={question} onAnswer={handleAnswer} disabled={disabled} />
            )}
            {question?.quizType === 'translate' && (
              <TranslateQuiz question={question} onAnswer={handleAnswer} disabled={disabled} />
            )}

            {/* Feedback */}
            {lastAnswerCorrect !== null && (
              <div className={`mt-4 p-3 rounded-lg text-center text-sm font-medium ${
                lastAnswerCorrect
                  ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                  : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
              }`}>
                {lastAnswerCorrect ? '✅ 正确！+20 EXP' : `❌ 正确答案: ${question?.word}`}
                <button
                  onClick={nextQuestion}
                  className="ml-4 underline hover:no-underline"
                >
                  下一题 →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 5: Verify quiz flow in browser**

Favorite a few words, click "开始测验", verify all three quiz types work, and session summary shows at the end.

- [ ] **Step 6: Commit**

```bash
git add src/components/quiz/
git commit -m "feat: implement quiz modal with choice, spell, and translate quiz types"
```

---

## Task 14: Achievement Toast & Data Backup

**Files:**
- Modify: `src/components/gamification/AchievementToast.tsx`
- Create: `src/components/DataBackup.tsx`

- [ ] **Step 1: Implement AchievementToast**

Update `src/components/gamification/AchievementToast.tsx`:

```tsx
import { useEffect } from 'react'
import { useStatsStore } from '../../stores/useStatsStore'

export default function AchievementToast() {
  const { recentUnlocks, clearRecentUnlocks } = useStatsStore()

  useEffect(() => {
    if (recentUnlocks.length > 0) {
      const timer = setTimeout(clearRecentUnlocks, 4000)
      return () => clearTimeout(timer)
    }
  }, [recentUnlocks, clearRecentUnlocks])

  if (recentUnlocks.length === 0) return null

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {recentUnlocks.map((name, i) => (
        <div
          key={i}
          className="bg-yellow-100 dark:bg-yellow-900/50 border border-yellow-300 dark:border-yellow-700 text-yellow-800 dark:text-yellow-200 px-4 py-3 rounded-lg shadow-lg animate-bounce text-sm font-medium"
        >
          🏆 成就解锁: {name}
        </div>
      ))}
    </div>
  )
}
```

- [ ] **Step 2: Implement DataBackup component**

Create `src/components/DataBackup.tsx`:

```tsx
import { useState } from 'react'
import { db } from '../db'

export default function DataBackup({ onClose }: { onClose: () => void }) {
  const [importing, setImporting] = useState(false)

  const handleExport = async () => {
    const data = {
      favorites: await db.favorites.toArray(),
      learningRecords: await db.learningRecords.toArray(),
      quizHistory: await db.quizHistory.toArray(),
      userStats: await db.userStats.toArray(),
      achievements: await db.achievements.toArray(),
      exportedAt: new Date().toISOString(),
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `learn-english-backup-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImporting(true)
    try {
      const text = await file.text()
      const data = JSON.parse(text)
      if (data.favorites) {
        await db.favorites.clear()
        await db.favorites.bulkAdd(data.favorites.map((f: any) => ({ ...f, id: undefined })))
      }
      if (data.learningRecords) {
        await db.learningRecords.clear()
        await db.learningRecords.bulkAdd(data.learningRecords.map((r: any) => ({ ...r, id: undefined })))
      }
      if (data.quizHistory) {
        await db.quizHistory.clear()
        await db.quizHistory.bulkAdd(data.quizHistory.map((q: any) => ({ ...q, id: undefined })))
      }
      if (data.userStats) {
        await db.userStats.clear()
        await db.userStats.bulkAdd(data.userStats)
      }
      if (data.achievements) {
        await db.achievements.clear()
        await db.achievements.bulkAdd(data.achievements.map((a: any) => ({ ...a, id: undefined })))
      }
      alert('数据导入成功！请刷新页面。')
      window.location.reload()
    } catch {
      alert('导入失败：文件格式不正确')
    } finally {
      setImporting(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-[#16213e] rounded-2xl shadow-xl w-full max-w-sm mx-4 p-6">
        <h2 className="text-lg font-bold mb-4">数据管理</h2>
        <div className="flex flex-col gap-3">
          <button
            onClick={handleExport}
            className="w-full py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors"
          >
            📤 导出数据
          </button>
          <label className="w-full py-3 bg-green-500 hover:bg-green-600 text-white rounded-lg text-sm font-medium transition-colors text-center cursor-pointer">
            {importing ? '导入中...' : '📥 导入数据'}
            <input type="file" accept=".json" onChange={handleImport} className="hidden" />
          </label>
          <button
            onClick={onClose}
            className="w-full py-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 text-sm"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Add settings button to TopBar to open DataBackup**

In `App.tsx`, add state and pass to TopBar:

```tsx
const [showBackup, setShowBackup] = useState(false)

// In the return JSX, add after <AchievementToast />:
{showBackup && <DataBackup onClose={() => setShowBackup(false)} />}

// Update TopBar props:
<TopBar isDark={isDark} onToggleTheme={toggle} onOpenBackup={() => setShowBackup(true)} />
```

In `TopBar.tsx`, add `onOpenBackup` prop and a gear button next to the theme toggle:

```tsx
interface TopBarProps {
  isDark: boolean
  onToggleTheme: () => void
  onOpenBackup: () => void
}

// Add this button before the theme toggle button:
<button
  onClick={onOpenBackup}
  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
  title="数据管理"
>
  ⚙️
</button>
```

Add the import at the top of `App.tsx`: `import DataBackup from './components/DataBackup'`

- [ ] **Step 4: Commit**

```bash
git add src/components/gamification/AchievementToast.tsx src/components/DataBackup.tsx src/components/layout/TopBar.tsx
git commit -m "feat: add achievement toast notifications and data backup/restore"
```

---

## Task 15: RightPanel Mastery Display Enhancement

**Files:**
- Modify: `src/components/layout/RightPanel.tsx`

- [ ] **Step 1: Add live mastery and review date display**

In RightPanel, after the favorite/learning buttons section, query the learning record for the current word and display actual mastery stars and next review date. Add a `useEffect` that loads the learning record whenever `currentWord` changes:

```tsx
const [learningRecord, setLearningRecord] = useState<LearningRecord | null>(null)

useEffect(() => {
  if (currentWord?.id) {
    db.learningRecords.where('wordId').equals(currentWord.id).first().then(r => setLearningRecord(r || null))
  } else {
    setLearningRecord(null)
  }
}, [currentWord])
```

Display:
```tsx
<p>掌握度: {'★'.repeat(learningRecord?.mastery || 0)}{'☆'.repeat(5 - (learningRecord?.mastery || 0))}</p>
<p>下次复习: {learningRecord?.nextReviewAt || '未开始学习'}</p>
```

- [ ] **Step 2: Verify mastery display updates after learning a word**

- [ ] **Step 3: Commit**

```bash
git add src/components/layout/RightPanel.tsx
git commit -m "feat: show live mastery stars and next review date in RightPanel"
```

---

## Task 16: Build Verification & GitHub Pages Deployment

**Files:**
- Create: `.github/workflows/deploy.yml`
- Create: `public/manifest.json`

- [ ] **Step 1: Create PWA manifest**

Create `public/manifest.json`:

```json
{
  "name": "英语单词学习",
  "short_name": "学英语",
  "description": "英语单词学习应用 - 间隔重复记忆法",
  "start_url": "./",
  "display": "standalone",
  "background_color": "#f9fafb",
  "theme_color": "#3b82f6",
  "icons": [
    {
      "src": "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>📖</text></svg>",
      "sizes": "any",
      "type": "image/svg+xml"
    }
  ]
}
```

Add this line inside `<head>` in `index.html`:
```html
<link rel="manifest" href="manifest.json">
```

- [ ] **Step 2: Create GitHub Actions deploy workflow**

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: true

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run build
      - uses: actions/configure-pages@v4
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
      - id: deployment
        uses: actions/deploy-pages@v4
```

- [ ] **Step 3: Verify production build**

```bash
npm run build
```

Expected: `dist/` folder created with no errors.

- [ ] **Step 4: Commit**

```bash
git add .github/workflows/deploy.yml public/manifest.json index.html
git commit -m "feat: add GitHub Pages deployment workflow and PWA manifest"
```

---

## Task 17: Final Integration Test

- [ ] **Step 1: Run all tests**

```bash
npx vitest run
```

Expected: All tests pass.

- [ ] **Step 2: Run TypeScript type check**

```bash
npx tsc --noEmit
```

Expected: No errors.

- [ ] **Step 3: Run production build**

```bash
npm run build
```

Expected: Build succeeds.

- [ ] **Step 4: Manual smoke test in browser**

Run `npm run dev` and verify the full flow:
1. App loads, dictionary imports on first launch
2. Search for a word (e.g., "apple") → word card displays
3. Click "收藏单词" → appears in left panel
4. Click "开始学习" → learning record created, EXP gained
5. Click "开始测验" → quiz modal opens with mixed question types
6. Complete quiz → session summary shows, stats updated in top bar
7. Toggle dark mode → UI switches themes
8. Export data → JSON file downloads
9. Streak/level/EXP all update correctly

- [ ] **Step 5: Final commit if any fixes needed**

```bash
git add -A
git commit -m "fix: final integration fixes"
```
