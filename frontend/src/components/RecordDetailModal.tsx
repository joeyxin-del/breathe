import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Trash2, Save, Calendar as CalendarIcon } from 'lucide-react'
import { Record, RecordType } from '../types'
import { updateRecord, deleteRecord } from '../utils/recordStorage'
import { getTypeLabel } from '../utils/contentDetector'

interface RecordDetailModalProps {
  record: Record | null
  isOpen: boolean
  onClose: () => void
  onUpdate?: () => void
}

export default function RecordDetailModal({
  record,
  isOpen,
  onClose,
  onUpdate
}: RecordDetailModalProps) {
  const [content, setContent] = useState('')
  const [type, setType] = useState<RecordType>('note')
  const [scheduledDate, setScheduledDate] = useState<string | null>(null)

  useEffect(() => {
    if (record) {
      setContent(record.content)
      setType(record.type)
      setScheduledDate(record.scheduledDate)
    }
  }, [record])

  const handleSave = () => {
    if (!record || !content.trim()) return

    updateRecord(record.id, {
      content: content.trim(),
      type,
      scheduledDate: scheduledDate || null,
      status: type === 'todo' ? (record.status || 'pending') : null,
      autoDetected: false
    })

    window.dispatchEvent(new Event('recordUpdated'))
    if (onUpdate) onUpdate()
    onClose()
  }

  const handleDelete = () => {
    if (!record) return
    
    if (confirm('确定要删除这条记录吗？')) {
      deleteRecord(record.id)
      window.dispatchEvent(new Event('recordUpdated'))
      if (onUpdate) onUpdate()
      onClose()
    }
  }

  const formatTime = (isoString: string) => {
    const date = new Date(isoString)
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (!record) return null

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* 背景遮罩 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
          />

          {/* 悬浮窗 */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-hidden flex flex-col">
              {/* 头部 */}
              <div className="flex items-center justify-between p-4 border-b">
                <h2 className="text-xl font-semibold text-gray-800">编辑记录</h2>
                <button
                  onClick={onClose}
                  className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>

              {/* 内容区 */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {/* 类型选择 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    类型
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as RecordType)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-breathe-blue-500"
                  >
                    <option value="todo">待办</option>
                    <option value="essay">随笔</option>
                    <option value="mood">心情</option>
                    <option value="note">笔记</option>
                  </select>
                </div>

                {/* 内容编辑 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    内容
                  </label>
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    rows={6}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-breathe-blue-500 resize-none"
                    placeholder="输入内容..."
                  />
                </div>

                {/* 日期选择（仅待办事项） */}
                {type === 'todo' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                      <CalendarIcon className="w-4 h-4" />
                      安排日期
                    </label>
                    <input
                      type="date"
                      value={scheduledDate || ''}
                      onChange={(e) => setScheduledDate(e.target.value || null)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-breathe-blue-500"
                    />
                  </div>
                )}

                {/* 创建时间 */}
                <div className="text-sm text-gray-500">
                  创建时间: {formatTime(record.createdAt)}
                </div>
              </div>

              {/* 底部操作 */}
              <div className="flex items-center justify-between p-4 border-t bg-gray-50">
                <button
                  onClick={handleDelete}
                  className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  删除
                </button>
                <button
                  onClick={handleSave}
                  disabled={!content.trim()}
                  className="flex items-center gap-2 px-4 py-2 bg-breathe-blue-500 text-white rounded-lg hover:bg-breathe-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Save className="w-4 h-4" />
                  保存
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

