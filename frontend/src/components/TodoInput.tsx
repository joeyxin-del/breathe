import { useState, KeyboardEvent } from 'react'
import { motion } from 'framer-motion'
import { Plus, Send } from 'lucide-react'
import { addTodo } from '../utils/todoStorage'

interface TodoInputProps {
  onTodoAdded?: () => void
}

export default function TodoInput({ onTodoAdded }: TodoInputProps) {
  const [input, setInput] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async () => {
    const trimmed = input.trim()
    if (!trimmed || isSubmitting) return

    if (trimmed.length > 200) {
      alert('待办事项内容不能超过200个字符')
      return
    }

    setIsSubmitting(true)
    
    try {
      addTodo(trimmed)
      setInput('')
      
      // 触发自定义事件，通知其他组件更新
      window.dispatchEvent(new Event('todoUpdated'))
      
      if (onTodoAdded) {
        onTodoAdded()
      }
    } catch (error) {
      console.error('Failed to add todo:', error)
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
            placeholder="记录一个想法..."
            maxLength={200}
            disabled={isSubmitting}
            className="w-full px-4 py-2 pr-10 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-breathe-blue-500 focus:border-transparent transition-all disabled:opacity-50"
          />
          {input.length > 0 && (
            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-gray-400">
              {input.length}/200
            </span>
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

