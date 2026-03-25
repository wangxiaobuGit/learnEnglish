import { useWordStore } from '../../stores/useWordStore'
import WordCard from '../word/WordCard'
import ExampleList from '../word/ExampleList'
import TagChips from '../word/TagChips'
import Dashboard from '../Dashboard'

export default function CenterPanel() {
  const currentWord = useWordStore(s => s.currentWord)

  if (!currentWord) {
    return <Dashboard />
  }

  return (
    <main className="flex-1 overflow-y-auto p-8 bg-gradient-to-br from-gray-50 to-blue-50/30 dark:from-[#1a1a2e] dark:to-[#16213e]">
      <div className="max-w-2xl mx-auto animate-fade-in">
        <WordCard word={currentWord} />
        <ExampleList examples={currentWord.examples} />
        <TagChips label="搭配" icon="🔗" items={currentWord.collocations} color="blue" />
        <TagChips label="同义词" icon="≈" items={currentWord.synonyms} color="green" />
        <TagChips label="反义词" icon="≠" items={currentWord.antonyms} color="red" />
      </div>
    </main>
  )
}
