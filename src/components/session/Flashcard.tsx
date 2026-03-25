import { useState, useEffect, useCallback } from 'react'
import { useSessionStore } from '../../stores/useSessionStore'
import { speak } from '../../utils/tts'
import type { Word } from '../../types'

export default function Flashcard() {
  const { words, currentIndex, nextWord, prevWord, finishLearning } = useSessionStore()
  const word = words[currentIndex]
  const [flipped, setFlipped] = useState(false)

  const total = words.length
  const isLast = currentIndex === total - 1

  // Reset flip state when word changes
  useEffect(() => {
    setFlipped(false)
  }, [currentIndex])

  // Auto-speak word when shown
  useEffect(() => {
    if (word) {
      speak(word.word)
    }
  }, [word])

  const handleFlip = useCallback(() => {
    setFlipped(f => !f)
  }, [])

  const handleNext = useCallback(() => {
    if (isLast) {
      finishLearning()
    } else {
      nextWord()
    }
  }, [isLast, finishLearning, nextWord])

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault()
      handleFlip()
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault()
      handleNext()
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault()
      prevWord()
    }
  }, [handleFlip, handleNext, prevWord])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  if (!word) return null

  return (
    <div className="min-h-full flex flex-col items-center justify-center p-6 bg-gradient-to-br from-gray-50 to-blue-50/30 dark:from-[#1a1a2e] dark:to-[#16213e]">
      <div className="w-full max-w-lg space-y-6">

        {/* Progress */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => useSessionStore.getState().reset()}
            className="text-sm text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          >
            ✕ 退出
          </button>
          <div className="flex-1 h-2 bg-gray-200 dark:bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-500"
              style={{ width: `${((currentIndex + 1) / total) * 100}%` }}
            />
          </div>
          <span className="text-sm text-gray-400 dark:text-gray-500 font-mono">
            {currentIndex + 1}/{total}
          </span>
        </div>

        {/* Card */}
        <div
          onClick={handleFlip}
          className="bg-white dark:bg-white/5 rounded-3xl shadow-lg border border-gray-100 dark:border-white/10 cursor-pointer hover:shadow-xl transition-all min-h-[320px] flex flex-col items-center justify-center p-8 select-none"
        >
          {!flipped ? (
            <FrontSide word={word} />
          ) : (
            <BackSide word={word} />
          )}
        </div>

        {/* Hint */}
        <p className="text-center text-xs text-gray-400 dark:text-gray-500">
          {!flipped ? '点击卡片查看释义' : '点击卡片翻回正面'}
          <span className="mx-2">·</span>
          <span>← → 切换</span>
          <span className="mx-2">·</span>
          <span>空格翻转</span>
        </p>

        {/* Navigation */}
        <div className="flex items-center gap-3">
          <button
            onClick={prevWord}
            disabled={currentIndex === 0}
            className="flex-1 py-3 rounded-xl text-sm font-medium border border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5 transition-all disabled:opacity-30"
          >
            ← 上一个
          </button>
          <button
            onClick={() => speak(word.word)}
            className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-500 flex items-center justify-center hover:bg-blue-100 dark:hover:bg-blue-500/20 transition-colors text-xl"
            title="播放发音"
          >
            🔊
          </button>
          <button
            onClick={handleNext}
            className={`flex-1 py-3 rounded-xl text-sm font-medium transition-all ${
              isLast
                ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:shadow-md'
                : 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:shadow-md'
            }`}
          >
            {isLast ? '开始测验 →' : '下一个 →'}
          </button>
        </div>

      </div>
    </div>
  )
}

function FrontSide({ word }: { word: Word }) {
  return (
    <div className="text-center animate-fade-in">
      <h2 className="text-4xl font-bold text-gray-800 dark:text-gray-100 mb-3">
        {word.word}
      </h2>
      {word.phonetic && (
        <p className="text-gray-400 dark:text-gray-500 text-lg">{word.phonetic}</p>
      )}
      {word.levelLabel && (
        <span className="inline-block mt-4 text-xs px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-500/10 text-blue-500 dark:text-blue-400 font-medium">
          {word.levelLabel}
        </span>
      )}
    </div>
  )
}

function BackSide({ word }: { word: Word }) {
  return (
    <div className="w-full animate-fade-in space-y-5">
      {/* Word */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100">{word.word}</h2>
        {word.phonetic && (
          <p className="text-gray-400 dark:text-gray-500 mt-1">{word.phonetic}</p>
        )}
      </div>

      {/* Definitions */}
      <div className="space-y-2">
        {word.definitionCn && (
          <div className="flex items-start gap-2">
            <span className="text-xs bg-red-50 dark:bg-red-500/10 text-red-500 px-2 py-0.5 rounded-md font-medium shrink-0 mt-0.5">中</span>
            <p className="text-gray-700 dark:text-gray-200">{word.definitionCn}</p>
          </div>
        )}
        {word.definitionEn && (
          <div className="flex items-start gap-2">
            <span className="text-xs bg-blue-50 dark:bg-blue-500/10 text-blue-500 px-2 py-0.5 rounded-md font-medium shrink-0 mt-0.5">EN</span>
            <p className="text-gray-600 dark:text-gray-300 text-sm">{word.definitionEn}</p>
          </div>
        )}
      </div>

      {/* Examples */}
      {word.examples.length > 0 && (
        <div>
          <p className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">例句</p>
          {word.examples.slice(0, 2).map((ex, i) => (
            <p key={i} className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed mb-1">
              {ex}
            </p>
          ))}
        </div>
      )}

      {/* Synonyms */}
      {word.synonyms.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          <span className="text-xs text-gray-400 mr-1">近义:</span>
          {word.synonyms.slice(0, 4).map((s, i) => (
            <span key={i} className="text-xs px-2 py-0.5 rounded-md bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400">
              {s}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
