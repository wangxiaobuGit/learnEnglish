export default function DataBackup({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-[#16213e] rounded-2xl shadow-xl p-6">
        <p>DataBackup placeholder</p>
        <button onClick={onClose}>Close</button>
      </div>
    </div>
  )
}
