import { useState, KeyboardEvent, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Send } from 'lucide-react'
import { addRecord } from '../utils/recordStorage'
import { detectContentType, getTypeLabel, getTypeColorClass } from '../utils/contentDetector'
import { RecordType } from '../types'

interface RecordInputProps {
  onRecordAdded?: () => void
}

export default function RecordInput({ onRecordAdded }: RecordInputProps) {
  const [input, setInput] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // 实时检测内容类型
  const detectedType = useMemo(() => {
    if (!input.trim()) return null
    return detectContentType(input)
  }, [input])

  const handleSubmit = async () => {
    const trimmed = input.trim()
    if (!trimmed || isSubmitting) return

    if (trimmed.length > 500) {
      alert('内容不能超过500个字符')
      return
    }

    setIsSubmitting(true)
    
    try {
      addRecord(trimmed)
      setInput('')
      
      // 触发自定义事件，通知其他组件更新
      window.dispatchEvent(new Event('recordUpdated'))
      
      if (onRecordAdded) {
        onRecordAdded()
      }
    } catch (error) {
      console.error('Failed to add record:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/80 backdrop-blur-sm rounded-lg p-4 shadow-sm"
    >
      <div className="flex items-center gap-2">
        <div className="flex-1 relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="记录一个想法、待办、心情..."
            maxLength={500}
            disabled={isSubmitting}
            className="w-full px-4 py-2 pr-20 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-breathe-blue-500 focus:border-transparent transition-all disabled:opacity-50"
          />
          {input.length > 0 && (
            <>
              {detectedType && (
                <span className={`absolute right-12 top-1/2 -translate-y-1/2 px-2 py-0.5 text-xs font-medium rounded ${getTypeColorClass(detectedType)} text-white`}>
                  {getTypeLabel(detectedType)}
                </span>
              )}
              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-gray-400">
                {input.length}/500
              </span>
            </>
          )}
        </div>
        <motion.button
          onClick={handleSubmit}
          disabled={!input.trim() || isSubmitting}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex items-center gap-2 px-4 py-2 bg-breathe-blue-500 text-white rounded-lg hover:bg-breathe-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">添加</span>
        </motion.button>
      </div>
    </motion.div>
  )
}

