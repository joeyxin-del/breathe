import { useEffect, useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Trash2, Calendar as CalendarIcon, ChevronRight } from 'lucide-react'
import { Record } from '../types'
import { getTodos, deleteRecord } from '../utils/recordStorage'
import RecordDetailModal from './RecordDetailModal'

interface TodoListProps {
  onNavigateToCalendar?: () => void
}

export default function TodoList({ onNavigateToCalendar }: TodoListProps) {
  const navigate = useNavigate()
  const [todos, setTodos] = useState<Record[]>([])
  const [selectedRecord, setSelectedRecord] = useState<Record | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null)

  const refreshTodos = () => {
    setTodos(getTodos()) // 仅获取待办事项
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
      if (e.key === 'breathe_records' || e.key === 'breathe_todos') {
        refreshTodos()
      }
    }
    
    // 监听自定义事件（同标签页更新）
    const handleCustomStorage = () => {
      refreshTodos()
    }
    
    window.addEventListener('storage', handleStorageChange)
    window.addEventListener('recordUpdated', handleCustomStorage)
    window.addEventListener('todoUpdated', handleCustomStorage) // 兼容旧事件
    
    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('recordUpdated', handleCustomStorage)
      window.removeEventListener('todoUpdated', handleCustomStorage)
    }
  }, [])

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (confirm('确定要删除这条待办事项吗？')) {
      deleteRecord(id)
      refreshTodos()
      window.dispatchEvent(new Event('recordUpdated'))
    }
  }

  const handleClick = (record: Record) => {
    setSelectedRecord(record)
    setIsModalOpen(true)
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
      <>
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
        <RecordDetailModal
          record={selectedRecord}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onUpdate={refreshTodos}
        />
      </>
    )
  }

  return (
    <>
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
                onClick={() => handleClick(todo)}
                className="group flex items-start gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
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
                  onClick={(e) => handleDelete(todo.id, e)}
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
      
      <RecordDetailModal
        record={selectedRecord}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onUpdate={refreshTodos}
      />
    </>
  )
}
