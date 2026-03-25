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
