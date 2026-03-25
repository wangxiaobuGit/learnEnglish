# English Word Learner Desktop App - Design Spec

## Overview

A desktop English vocabulary learning application built with React + Electron, targeting Chinese English learners. The app replaces traditional word-memorization apps (Baicizhan, Momo) by emphasizing understanding and usage over rote memorization.

**Core principle:** Each word takes < 3 minutes. Every session has feedback. Gamification keeps users coming back.

## Technology Stack

- **Frontend:** React 18 + TypeScript + TailwindCSS + Vite
- **Desktop:** Electron (main process manages SQLite, renderer runs React)
- **Database:** better-sqlite3 (runs in Electron main process, IPC bridge to renderer)
- **Local dictionary:** ECDICT subset (~30,000 common words, pre-built SQLite shipped with app)
- **External API:** Free Dictionary API (supplements examples, synonyms, collocations)
- **State management:** Zustand (lightweight, hook-based)
- **Native rebuild:** `@electron/rebuild` for better-sqlite3 compatibility
- **UI language:** Chinese

## Architecture

Four-layer modular design:

```
┌─────────────────────────────────────────┐
│            UI Layer (React + Tailwind)   │
│  Left: word list │ Center: details │ Right: query │
├─────────────────────────────────────────┤
│            Dictionary Service Layer      │
│  Local lookup → Free Dictionary API fallback │
├─────────────────────────────────────────┤
│            Learning Algorithm Layer      │
│  SM-2 spaced repetition │ Mastery calc │ Quiz gen │
├─────────────────────────────────────────┤
│            Data Storage Layer (SQLite)   │
│  Words │ Learning records │ User data │ Achievements │
└─────────────────────────────────────────┘
```

**IPC Bridge:** Electron main process exposes database operations via `ipcMain.handle()`. Renderer calls via `ipcRenderer.invoke()`. All DB access goes through a typed API layer — renderer never touches SQLite directly.

**IPC API Contract (key channels):**
- `db:words:lookup(word: string)` → `Word | null`
- `db:words:search(prefix: string)` → `Word[]`
- `db:words:upsert(word: Word)` → `void`
- `db:favorites:list()` → `FavoriteWord[]`
- `db:favorites:add(wordId: number)` → `void`
- `db:favorites:remove(wordId: number)` → `void`
- `db:learning:getRecord(wordId: number)` → `LearningRecord | null`
- `db:learning:getDueForReview()` → `LearningRecord[]`
- `db:learning:updateRecord(record: LearningRecord)` → `void`
- `db:quiz:saveResult(result: QuizResult)` → `void`
- `db:quiz:getSessionHistory(sessionId: string)` → `QuizResult[]`
- `db:stats:get()` → `UserStats`
- `db:stats:update(stats: Partial<UserStats>)` → `void`
- `db:achievements:list()` → `Achievement[]`
- `db:achievements:unlock(type: string)` → `void`

## ECDICT Strategy

Ship a **pre-built SQLite file** containing ~30,000 common English words (filtered from ECDICT by frequency). This avoids the problem of importing the full 3.4M-entry CSV at runtime.

- **Build step:** A script (`scripts/build-dictionary.ts`) filters ECDICT CSV by word frequency, maps columns to our `words` schema, and produces `resources/dictionary.db`.
- **Shipped with app:** The pre-built `dictionary.db` is bundled in the Electron `resources/` folder.
- **First launch:** The app copies `dictionary.db` to the user data directory (`app.getPath('userData')/learnEnglish.db`) and creates additional tables (favorites, learning_records, etc.).
- **Column mapping:** ECDICT `word` → `word`, `phonetic` → `phonetic`, `translation` → `definition_cn`, `definition` → `definition_en`, `exchange` → parsed for synonyms.
- **Long tail:** Words not in the local subset are fetched from Free Dictionary API and cached into the same DB.

## Database Migrations

Schema versioning via a `schema_version` PRAGMA (`PRAGMA user_version`).

- On startup, read `PRAGMA user_version` and compare to the app's expected version.
- Run migration functions sequentially: `migrate_v0_to_v1()`, `migrate_v1_to_v2()`, etc.
- Each migration is wrapped in a transaction.
- The initial schema creation counts as v1.

## Word Lifecycle

A word progresses through these states:

1. **Queried:** User searches a word → word is looked up (local + API) and displayed. A row exists in `words` table. No learning record yet.
2. **Favorited:** User clicks the favorite button → row added to `favorites`. The word appears in the left panel word book.
3. **Learning:** User clicks "Start Learning" or the word appears in a quiz → a `learning_records` row is created with default values (ease_factor=2.5, interval=0, repetitions=0, mastery=0, next_review_at=today).
4. **Reviewing:** `next_review_at <= today` → word appears in "Today's Review" queue. After review, SM-2 updates the record.
5. **Mastered:** mastery reaches 5 (derived from sustained high performance). Word still appears in review queue but at long intervals.

**What counts as "learning a word" (+10 EXP):** Creating a new `learning_records` entry (first time only).
**What counts as "reviewing" (+5 EXP):** Completing a review interaction on a word that already has a learning record.
**"Today's Review" button:** Fetches all words where `next_review_at <= today`, presents them as flashcards with quality rating (0-5).

## Data Model

### words
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER PK | Auto-increment |
| word | TEXT UNIQUE | The English word |
| phonetic | TEXT | IPA phonetic notation |
| definition_en | TEXT | English definition |
| definition_cn | TEXT | Chinese definition |
| examples | TEXT (JSON) | Array of example sentences, minimum 3 |
| collocations | TEXT (JSON) | Common collocations |
| synonyms | TEXT (JSON) | Synonym list |
| antonyms | TEXT (JSON) | Antonym list |
| source | TEXT | 'local' or 'api' |
| created_at | TEXT | ISO timestamp |

### favorites
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER PK | Auto-increment |
| word_id | INTEGER FK | References words.id |
| added_at | TEXT | ISO timestamp |

### learning_records
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER PK | Auto-increment |
| word_id | INTEGER FK UNIQUE | References words.id |
| ease_factor | REAL | SM-2 ease factor, default 2.5 |
| interval | INTEGER | Days until next review |
| repetitions | INTEGER | Consecutive correct recalls |
| mastery | INTEGER | 0-5 derived proficiency: floor(min(5, repetitions * 0.5 + avg_recent_quality * 0.5)) |
| next_review_at | TEXT | ISO date for next review |
| last_reviewed_at | TEXT | ISO timestamp of last review |

### quiz_history
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER PK | Auto-increment |
| word_id | INTEGER FK | References words.id |
| quiz_type | TEXT | 'choice', 'spell', or 'translate' |
| is_correct | INTEGER | 0 or 1 |
| session_id | TEXT | UUID grouping questions in one quiz session |
| answered_at | TEXT | ISO timestamp |

### user_stats
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER PK | Always 1 (single user) |
| total_words_learned | INTEGER | Lifetime count |
| streak_days | INTEGER | Consecutive study days |
| last_study_date | TEXT | ISO date |
| exp | INTEGER | Total experience points |
| level | INTEGER | Current level (1-50) |

### achievements
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER PK | Auto-increment |
| type | TEXT | Achievement identifier |
| name | TEXT | Display name |
| description | TEXT | Achievement description |
| target_value | INTEGER | Target to unlock |
| current_value | INTEGER | Current progress |
| unlocked_at | TEXT | NULL until unlocked |

## Dictionary Service (Hybrid Lookup)

1. User enters a word
2. Query local SQLite `words` table first
3. If found with complete data → return immediately
4. If missing or incomplete → call Free Dictionary API (`https://api.dictionaryapi.dev/api/v2/entries/en/{word}`)
5. Merge API results with local data (local CN definition + API examples/synonyms)
6. Cache merged result back into `words` table
7. If API fails → return local data only (graceful degradation)

## SM-2 Spaced Repetition Algorithm

When user reviews a word and provides quality rating q (0-5):

```
if q >= 3 (recalled successfully):
  if repetitions == 0: interval = 1
  elif repetitions == 1: interval = 6
  else: interval = round(interval * ease_factor)
  repetitions += 1
else (forgot):
  repetitions = 0
  interval = 1

ease_factor = max(1.3, ease_factor + (0.1 - (5-q) * (0.08 + (5-q) * 0.02)))
next_review_at = today + interval days

# mastery is derived, not directly set from q:
# mastery = floor(min(5, repetitions * 0.5 + avg_of_last_5_quality_ratings * 0.5))
# This provides a stable proficiency measure that won't jump erratically.
```

## Gamification System

### Experience Points (EXP)
- Learn a new word: +10 EXP
- Correct quiz answer: +20 EXP
- Review a word: +5 EXP
- Daily streak bonus: +50 EXP

### Level System (Lv1 - Lv50)
- Formula: `required_exp = floor(100 * 1.15^(level-1))`
- Lv1=0, Lv2=100, Lv3=115, Lv10~=335, Lv50~=8,827

### Achievements (15 preset)
- Word count milestones: 100, 500, 1000, 5000 words
- Streak milestones: 7, 30, 100 consecutive days
- Quiz milestones: first perfect quiz, 100 correct answers, 1000 correct answers
- Mastery milestones: first word mastered (level 5), 50 words mastered, 200 words mastered
- Special: first word learned, first quiz taken

### Streak System
- A "study day" = at least 1 word learned or reviewed
- Checked against `user_stats.last_study_date`
- If today - last_study_date > 1 day → streak resets to 0

## Quiz System

Three quiz types, randomly mixed:

### Choice Quiz (选择题)
- Show Chinese definition → pick correct English word from 4 options
- Distractors: random words from the user's word pool with similar mastery level

### Spell Quiz (拼写填空)
- Show Chinese definition + first letter hint → user types the word
- Case-insensitive comparison

### Translate Quiz (中译英)
- Show Chinese definition → user types the full English word
- No hints provided, strictest mode

Quiz sessions: 10 questions per session. Words selected from due-for-review pool first, then random from favorites.

## UI Layout

### Main Window (three-column)

**Top bar:** Today's stats (words learned, words to review, streak, level, EXP progress bar)

**Left panel (240px):**
- Favorites/word book list, scrollable
- Recent queries section
- Each item shows word + mastery stars

**Center panel (flex):**
- Word detail card: word, phonetic, CN definition, EN definition
- Examples section (numbered list)
- Collocations (tag-style chips)
- Synonyms / Antonyms

**Right panel (280px):**
- Search input + query button
- Favorite toggle button
- Mastery display (stars)
- Next review date
- Action buttons: "Start Quiz", "Today's Review"

### Quiz Mode (overlay/modal)
- Progress indicator (3/10)
- Question display
- Answer options or text input
- Immediate feedback (correct/incorrect + EXP gained)
- Session summary at end

### Theme
- Light mode: white background, blue-gray accents (Notion-like)
- Dark mode: dark gray background (#1a1a2e), soft highlights
- Toggle in bottom bar or top bar
- TailwindCSS `dark:` variant classes
- User preference persisted in localStorage

## Project Structure

```
learnEnglish/
├── package.json
├── electron/
│   ├── main.ts              # Electron main process
│   ├── preload.ts            # IPC bridge
│   └── database/
│       ├── index.ts          # DB initialization & migrations
│       ├── words.ts          # Word CRUD operations
│       ├── learning.ts       # Learning record operations
│       ├── quiz.ts           # Quiz history operations
│       ├── stats.ts          # User stats operations
│       └── achievements.ts   # Achievement operations
├── src/
│   ├── main.tsx              # React entry
│   ├── App.tsx               # Root component + router
│   ├── components/
│   │   ├── layout/
│   │   │   ├── TopBar.tsx        # Stats bar
│   │   │   ├── LeftPanel.tsx     # Word list
│   │   │   ├── CenterPanel.tsx   # Word details
│   │   │   └── RightPanel.tsx    # Query + actions
│   │   ├── word/
│   │   │   ├── WordCard.tsx      # Word detail display
│   │   │   ├── ExampleList.tsx   # Example sentences
│   │   │   └── TagChips.tsx      # Collocations/synonyms
│   │   ├── quiz/
│   │   │   ├── QuizModal.tsx     # Quiz container
│   │   │   ├── ChoiceQuiz.tsx    # Multiple choice
│   │   │   ├── SpellQuiz.tsx     # Spelling quiz
│   │   │   └── TranslateQuiz.tsx # Translation quiz
│   │   └── gamification/
│   │       ├── LevelBadge.tsx    # Level display
│   │       ├── StreakDisplay.tsx  # Streak counter
│   │       ├── ExpBar.tsx        # EXP progress bar
│   │       └── AchievementToast.tsx # Achievement popup
│   ├── services/
│   │   ├── dictionaryService.ts  # Hybrid lookup logic
│   │   ├── learningService.ts    # SM-2 algorithm
│   │   ├── quizService.ts        # Quiz generation
│   │   ├── gamificationService.ts # EXP/level/achievement calc
│   │   └── ipcClient.ts         # Typed IPC wrapper
│   ├── hooks/
│   │   ├── useWord.ts
│   │   ├── useFavorites.ts
│   │   ├── useQuiz.ts
│   │   ├── useStats.ts
│   │   └── useTheme.ts
│   ├── types/
│   │   └── index.ts              # TypeScript interfaces
│   └── styles/
│       └── globals.css           # Tailwind base + custom styles
├── resources/
│   └── ecdict.csv                # ECDICT dictionary data
├── tailwind.config.js
├── vite.config.ts
├── electron-builder.json
└── tsconfig.json
```

## Phase 4 - Future Extensions (Design Only)

### AI English Assistant
- Integrate Claude API for conversational practice
- Context-aware: use the current word in dialogue
- Separate chat panel, toggleable

### Auto-generated Examples
- Use LLM to generate contextual example sentences
- Difficulty-appropriate based on user level

### Text-to-Speech (TTS)
- Web Speech API (`speechSynthesis`) for browser-based TTS
- Add play button next to phonetic notation
- Support both US and UK pronunciation

### Pronunciation Scoring (ASR)
- Web Speech API (`SpeechRecognition`) for voice input
- Compare recognized text with target word
- Simple match scoring (exact match = 100%, partial = weighted)

### Daily Study Plan
- Algorithm suggests daily word count based on user history
- Mix of new words + review words
- Adaptive: reduce load if user struggles

### Word Memory Games
- Match game: flip cards to match word + definition
- Spelling challenge: timed spelling bee
- Separate game mode accessible from main menu

### Chrome Extension
- Highlight words on any webpage
- Quick lookup via popup
- Add to favorites directly from browser
- Sync with desktop app via shared SQLite or API

### Multi-device Sync
- Add user authentication (email/OAuth)
- Cloud database (PostgreSQL/Supabase)
- Sync queue for offline-first architecture
- Conflict resolution: last-write-wins for simple fields
