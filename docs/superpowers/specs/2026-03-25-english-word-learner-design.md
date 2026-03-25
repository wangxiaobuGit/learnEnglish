# English Word Learner Web App - Design Spec

## Overview

A web-based English vocabulary learning application deployed on GitHub Pages, targeting Chinese English learners. The app replaces traditional word-memorization apps (Baicizhan, Momo) by emphasizing understanding and usage over rote memorization.

**Core principle:** Each word takes < 3 minutes. Every session has feedback. Gamification keeps users coming back.

## Technology Stack

- **Frontend:** React 18 + TypeScript + TailwindCSS + Vite
- **Hosting:** GitHub Pages (static SPA)
- **Database:** IndexedDB via Dexie.js (browser-local storage)
- **Local dictionary:** Built-in JSON dictionary (~30,000 common words, bundled as static asset)
- **External API:** Free Dictionary API (supplements examples, synonyms, collocations)
- **State management:** Zustand (lightweight, hook-based)
- **Offline:** PWA (Service Worker + manifest) for offline access
- **UI language:** Chinese

## Architecture

Three-layer modular design (no IPC needed):

```
┌─────────────────────────────────────────┐
│            UI Layer (React + Tailwind)   │
│  Left: word list │ Center: details │ Right: query │
├─────────────────────────────────────────┤
│            Service Layer                 │
│  Dictionary │ SM-2 Algorithm │ Quiz │ Gamification │
├─────────────────────────────────────────┤
│            Data Layer (Dexie.js/IndexedDB)│
│  Words │ Learning records │ User data │ Achievements │
└─────────────────────────────────────────┘
```

All layers run in the browser. Services call Dexie.js directly — no IPC bridge needed.

## Dictionary Strategy

Ship a **bundled JSON file** (`public/dictionary.json`) containing ~30,000 common English words with Chinese definitions. On first load, the app imports this JSON into IndexedDB for fast querying.

- **Build step:** A script (`scripts/build-dictionary.ts`) filters ECDICT CSV by word frequency, maps columns to our schema, and outputs `public/dictionary.json`.
- **First launch:** App detects empty IndexedDB → imports `dictionary.json` into the `words` table. Shows a progress bar during import (~5-10 seconds).
- **Subsequent launches:** IndexedDB already populated, skip import.
- **Long tail:** Words not in the local set are fetched from Free Dictionary API and cached into IndexedDB.
- **Data backup:** Export/import feature allows users to save all data (favorites, learning records, stats) as a JSON file to prevent data loss from browser clearing.

## Database Schema (Dexie.js / IndexedDB)

### words
| Field | Type | Index | Description |
|-------|------|-------|-------------|
| id | number (auto) | PK | Auto-increment |
| word | string | unique | The English word |
| phonetic | string | | IPA phonetic notation |
| definitionEn | string | | English definition |
| definitionCn | string | | Chinese definition |
| examples | string[] | | Example sentences (aim for 3+) |
| collocations | string[] | | Common collocations |
| synonyms | string[] | | Synonym list |
| antonyms | string[] | | Antonym list |
| source | string | | 'local' or 'api' |
| createdAt | string | | ISO timestamp |

### favorites
| Field | Type | Index | Description |
|-------|------|-------|-------------|
| id | number (auto) | PK | Auto-increment |
| wordId | number | indexed | References words.id |
| addedAt | string | | ISO timestamp |

### learningRecords
| Field | Type | Index | Description |
|-------|------|-------|-------------|
| id | number (auto) | PK | Auto-increment |
| wordId | number | unique | References words.id |
| easeFactor | number | | SM-2 ease factor, default 2.5 |
| interval | number | | Days until next review |
| repetitions | number | | Consecutive correct recalls |
| mastery | number | | 0-5 derived proficiency |
| nextReviewAt | string | indexed | ISO date for next review |
| lastReviewedAt | string | | ISO timestamp of last review |

### quizHistory
| Field | Type | Index | Description |
|-------|------|-------|-------------|
| id | number (auto) | PK | Auto-increment |
| wordId | number | indexed | References words.id |
| quizType | string | | 'choice', 'spell', or 'translate' |
| isCorrect | boolean | | true or false |
| sessionId | string | indexed | UUID grouping questions in one session |
| answeredAt | string | | ISO timestamp |

### userStats (single record, id=1)
| Field | Type | Description |
|-------|------|-------------|
| id | number | Always 1 |
| totalWordsLearned | number | Lifetime count |
| streakDays | number | Consecutive study days |
| lastStudyDate | string | ISO date |
| exp | number | Total experience points |
| level | number | Current level (1-50) |

### achievements
| Field | Type | Index | Description |
|-------|------|-------|-------------|
| id | number (auto) | PK | Auto-increment |
| type | string | unique | Achievement identifier |
| name | string | | Display name |
| description | string | | Achievement description |
| targetValue | number | | Target to unlock |
| currentValue | number | | Current progress |
| unlockedAt | string | null | NULL until unlocked |

## Word Lifecycle

1. **Queried:** User searches a word → looked up locally, then API if needed. Row exists in `words`. No learning record yet.
2. **Favorited:** User clicks favorite → row added to `favorites`. Word appears in left panel.
3. **Learning:** User clicks "Start Learning" or word appears in quiz → `learningRecords` entry created (easeFactor=2.5, interval=0, repetitions=0, mastery=0, nextReviewAt=today).
4. **Reviewing:** `nextReviewAt <= today` → word appears in "Today's Review". After review, SM-2 updates the record.
5. **Mastered:** mastery reaches 5 (sustained high performance). Still reviews but at long intervals.

**EXP triggers:**
- "Learning a word" (+10 EXP): creating a new `learningRecords` entry (first time only).
- "Reviewing" (+5 EXP): completing a review on an existing learning record.
- "Correct quiz answer" (+20 EXP): answering correctly in quiz mode.

## Dictionary Service (Hybrid Lookup)

1. User enters a word
2. Query IndexedDB `words` table first
3. If found with complete data → return immediately
4. If missing or incomplete → call Free Dictionary API (`https://api.dictionaryapi.dev/api/v2/entries/en/{word}`)
5. Merge API results with local data (local CN definition + API examples/synonyms)
6. Cache merged result back into IndexedDB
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
- Checked against `userStats.lastStudyDate`
- If today - lastStudyDate > 1 day → streak resets to 0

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

### Main Window (three-column, responsive)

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
- Toggle in top bar
- TailwindCSS `dark:` variant classes
- User preference persisted in localStorage

## Project Structure

```
learnEnglish/
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.json
├── index.html
├── public/
│   ├── dictionary.json           # Pre-built ~30k word dictionary
│   ├── manifest.json             # PWA manifest
│   └── sw.js                     # Service Worker for offline
├── scripts/
│   └── build-dictionary.ts       # ECDICT CSV → JSON converter
├── src/
│   ├── main.tsx                  # React entry
│   ├── App.tsx                   # Root component
│   ├── db/
│   │   └── index.ts              # Dexie.js database definition & init
│   ├── components/
│   │   ├── layout/
│   │   │   ├── TopBar.tsx        # Stats bar
│   │   │   ├── LeftPanel.tsx     # Word list / favorites
│   │   │   ├── CenterPanel.tsx   # Word details
│   │   │   └── RightPanel.tsx    # Query + actions
│   │   ├── word/
│   │   │   ├── WordCard.tsx      # Word detail display
│   │   │   ├── ExampleList.tsx   # Example sentences
│   │   │   └── TagChips.tsx      # Collocations/synonyms chips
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
│   │   ├── dictionaryService.ts  # Hybrid lookup (local + API)
│   │   ├── learningService.ts    # SM-2 algorithm
│   │   ├── quizService.ts        # Quiz generation
│   │   └── gamificationService.ts # EXP/level/achievement calc
│   ├── stores/
│   │   ├── useWordStore.ts       # Current word state
│   │   ├── useFavoriteStore.ts   # Favorites state
│   │   ├── useQuizStore.ts       # Quiz session state
│   │   └── useStatsStore.ts      # User stats & achievements
│   ├── hooks/
│   │   └── useTheme.ts           # Dark mode toggle
│   ├── types/
│   │   └── index.ts              # TypeScript interfaces
│   └── styles/
│       └── globals.css           # Tailwind base + custom styles
└── .github/
    └── workflows/
        └── deploy.yml            # GitHub Actions → GitHub Pages
```

## GitHub Pages Deployment

- GitHub Actions workflow: on push to `main`, run `npm run build`, deploy `dist/` to GitHub Pages.
- Vite config: set `base` to repo name for correct asset paths.
- SPA routing: use hash router (`/#/`) to avoid 404s on page refresh.

## Data Backup & Restore

Since data lives in browser IndexedDB, provide export/import:
- **Export:** Serialize all tables (favorites, learningRecords, quizHistory, userStats, achievements) to a JSON file for download.
- **Import:** Read JSON file, validate schema, upsert into IndexedDB.
- Accessible from a settings/gear icon in the top bar.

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
- Sync with main app via shared IndexedDB or API

### Multi-device Sync
- Add user authentication (email/OAuth)
- Cloud database (Supabase/Firebase)
- Sync queue for offline-first architecture
- Conflict resolution: last-write-wins for simple fields
