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
