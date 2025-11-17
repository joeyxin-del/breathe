import { useEffect, useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Trash2, Calendar as CalendarIcon, ChevronRight } from 'lucide-react'
import { Todo } from '../types'
import { loadTodos, deleteTodo } from '../utils/todoStorage'

interface TodoListProps {
  onNavigateToCalendar?: () => void
}

export default function TodoList({ onNavigateToCalendar }: TodoListProps) {
  const navigate = useNavigate()
  const [todos, setTodos] = useState<Todo[]>([])
  const containerRef = useRef<HTMLDivElement>(null)
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null)

  const refreshTodos = () => {
    setTodos(loadTodos())
  }

  const handleNavigateToCalendar = () => {
    if (onNavigateToCalendar) {
      onNavigateToCalendar()
    } else {
      navigate('/calendar')
    }
  }

  // 右滑手势处理
  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0]
    touchStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now()
    }
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return

    const touch = e.changedTouches[0]
    const deltaX = touch.clientX - touchStartRef.current.x
    const deltaY = touch.clientY - touchStartRef.current.y
    const deltaTime = Date.now() - touchStartRef.current.time

    // 右滑判断：向右滑动超过50px，垂直偏移小于100px，时间小于300ms
    if (deltaX > 50 && Math.abs(deltaY) < 100 && deltaTime < 300) {
      handleNavigateToCalendar()
    }

    touchStartRef.current = null
  }

  useEffect(() => {
    // 初始加载
    refreshTodos()
    
    // 监听storage变化（支持多标签页同步）
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'breathe_todos') {
        refreshTodos()
      }
    }
    
    // 监听自定义事件（同标签页更新）
    const handleCustomStorage = () => {
      refreshTodos()
    }
    
    window.addEventListener('storage', handleStorageChange)
    window.addEventListener('todoUpdated', handleCustomStorage)
    
    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('todoUpdated', handleCustomStorage)
    }
  }, [])

  const handleDelete = (id: string) => {
    deleteTodo(id)
    refreshTodos()
    // 触发自定义事件通知其他组件
    window.dispatchEvent(new Event('todoUpdated'))
  }

  const formatTime = (isoString: string) => {
    const date = new Date(isoString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return '刚刚'
    if (diffMins < 60) return `${diffMins}分钟前`
    if (diffHours < 24) return `${diffHours}小时前`
    if (diffDays < 7) return `${diffDays}天前`
    
    return date.toLocaleDateString('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (todos.length === 0) {
    return (
      <motion.div
        ref={containerRef}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="bg-white/80 backdrop-blur-sm rounded-lg p-6 shadow-sm touch-pan-y"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-800">待办事项</h2>
          <button
            onClick={handleNavigateToCalendar}
            className="flex items-center gap-1 text-sm text-breathe-purple-500 hover:text-breathe-purple-600 transition-colors"
            title="右滑或点击进入月历"
          >
            <CalendarIcon className="w-4 h-4" />
            月历
          </button>
        </div>
        <div className="text-center py-8 text-gray-400">
          <p>暂无待办事项</p>
          <p className="text-sm mt-2">在下方输入框添加待办事项</p>
          <p className="text-xs mt-2 text-breathe-purple-500">💡 右滑此区域可进入月历</p>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="bg-white/80 backdrop-blur-sm rounded-lg p-6 shadow-sm touch-pan-y"
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-800">待办事项</h2>
        <button
          onClick={handleNavigateToCalendar}
          className="flex items-center gap-1 text-sm text-breathe-purple-500 hover:text-breathe-purple-600 transition-colors"
          title="右滑或点击进入月历"
        >
          <CalendarIcon className="w-4 h-4" />
          月历
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
      
      <div className="space-y-2 max-h-[500px] overflow-y-auto">
        <AnimatePresence>
          {todos.map((todo, index) => (
            <motion.div
              key={todo.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20, height: 0 }}
              transition={{ delay: index * 0.05 }}
              className="group flex items-start gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <p className="text-gray-800 break-words">{todo.content}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-gray-500">
                    {formatTime(todo.createdAt)}
                  </span>
                  {todo.status === 'scheduled' && todo.scheduledDate && (
                    <span className="text-xs px-2 py-0.5 bg-breathe-purple-100 text-breathe-purple-700 rounded">
                      已安排: {new Date(todo.scheduledDate).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })}
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={() => handleDelete(todo.id)}
                className="opacity-0 group-hover:opacity-100 transition-opacity p-1 text-gray-400 hover:text-red-500"
                title="删除"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}

