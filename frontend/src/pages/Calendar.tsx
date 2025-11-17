import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Home } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Todo } from '../types'
import { loadTodos } from '../utils/todoStorage'

export default function Calendar() {
  const navigate = useNavigate()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [todos, setTodos] = useState<Todo[]>([])

  useEffect(() => {
    // 加载待办事项
    const refreshTodos = () => {
      setTodos(loadTodos())
    }
    
    refreshTodos()
    
    // 监听待办事项更新
    const handleTodoUpdate = () => {
      refreshTodos()
    }
    
    window.addEventListener('todoUpdated', handleTodoUpdate)
    window.addEventListener('storage', handleTodoUpdate)
    
    return () => {
      window.removeEventListener('todoUpdated', handleTodoUpdate)
      window.removeEventListener('storage', handleTodoUpdate)
    }
  }, [])

  // 获取当前月份的第一天和最后一天
  const monthStart = useMemo(() => {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    return new Date(year, month, 1)
  }, [currentDate])

  const monthEnd = useMemo(() => {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    return new Date(year, month + 1, 0)
  }, [currentDate])

  // 生成日历网格
  const calendarDays = useMemo(() => {
    const days: (Date | null)[] = []
    
    // 获取月份第一天是星期几（0=周日，1=周一...）
    const firstDayOfWeek = monthStart.getDay()
    // 转换为周一为0的格式
    const firstDayIndex = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1
    
    // 填充上个月的日期（灰色显示）
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const date = new Date(monthStart)
      date.setDate(date.getDate() - i - 1)
      days.push(date)
    }
    
    // 填充当前月的日期
    for (let day = 1; day <= monthEnd.getDate(); day++) {
      const date = new Date(monthStart)
      date.setDate(day)
      days.push(date)
    }
    
    // 填充下个月的日期（补齐42个格子，6行x7列）
    const remainingDays = 42 - days.length
    for (let day = 1; day <= remainingDays; day++) {
      const date = new Date(monthEnd)
      date.setDate(date.getDate() + day)
      days.push(date)
    }
    
    return days
  }, [monthStart, monthEnd])

  // 获取某一天的待办事项
  const getTodosForDate = (date: Date | null): Todo[] => {
    if (!date) return []
    
    const dateStr = date.toISOString().split('T')[0]
    return todos.filter(todo => 
      todo.scheduledDate === dateStr && !todo.completed
    )
  }

  // 判断是否是今天
  const isToday = (date: Date | null): boolean => {
    if (!date) return false
    const today = new Date()
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    )
  }

  // 判断是否是当前月份
  const isCurrentMonth = (date: Date | null): boolean => {
    if (!date) return false
    return (
      date.getMonth() === currentDate.getMonth() &&
      date.getFullYear() === currentDate.getFullYear()
    )
  }

  // 切换月份
  const goToPreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))
  }

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))
  }

  const goToToday = () => {
    setCurrentDate(new Date())
  }

  const monthNames = [
    '一月', '二月', '三月', '四月', '五月', '六月',
    '七月', '八月', '九月', '十月', '十一月', '十二月'
  ]

  const weekDayNames = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']

  return (
    <div className="max-w-6xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/')}
              className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
              title="返回首页"
            >
              <Home className="w-5 h-5" />
            </button>
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
              <CalendarIcon className="w-8 h-8 text-breathe-purple-500" />
              月历视图
            </h1>
          </div>
          <button
            onClick={goToToday}
            className="px-4 py-2 text-sm bg-breathe-blue-500 text-white rounded-lg hover:bg-breathe-blue-600 transition-colors"
          >
            今天
          </button>
        </div>

        {/* 月份切换 */}
        <div className="flex items-center justify-between bg-white/80 backdrop-blur-sm rounded-lg p-4 shadow-sm">
          <button
            onClick={goToPreviousMonth}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <ChevronLeft className="w-6 h-6 text-gray-600" />
          </button>
          
          <h2 className="text-2xl font-semibold text-gray-800">
            {currentDate.getFullYear()}年 {monthNames[currentDate.getMonth()]}
          </h2>
          
          <button
            onClick={goToNextMonth}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <ChevronRight className="w-6 h-6 text-gray-600" />
          </button>
        </div>
      </motion.div>

      {/* 日历网格 */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="bg-white/80 backdrop-blur-sm rounded-lg p-6 shadow-sm"
      >
        {/* 星期标题 */}
        <div className="grid grid-cols-7 gap-2 mb-2">
          {weekDayNames.map((day) => (
            <div
              key={day}
              className="text-center text-sm font-semibold text-gray-600 py-2"
            >
              {day}
            </div>
          ))}
        </div>

        {/* 日期网格 */}
        <div className="grid grid-cols-7 gap-2">
          <AnimatePresence mode="wait">
            {calendarDays.map((date, index) => {
              const dateTodos = getTodosForDate(date)
              const isCurrentMonthDay = isCurrentMonth(date)
              const isTodayDate = isToday(date)
              
              return (
                <motion.div
                  key={`${date?.getTime() || index}-${currentDate.getTime()}`}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: index * 0.01 }}
                  className={`
                    aspect-square p-2 rounded-lg border-2 transition-all
                    ${isCurrentMonthDay 
                      ? 'bg-gray-50 border-gray-200 hover:border-breathe-purple-300 hover:bg-breathe-purple-50' 
                      : 'bg-gray-100/50 border-gray-100 text-gray-400'
                    }
                    ${isTodayDate 
                      ? 'border-breathe-blue-500 bg-breathe-blue-50 ring-2 ring-breathe-blue-200' 
                      : ''
                    }
                    ${dateTodos.length > 0 
                      ? 'border-breathe-purple-400 bg-breathe-purple-100' 
                      : ''
                    }
                  `}
                >
                  <div className="flex flex-col h-full">
                    <div className={`
                      text-sm font-medium mb-1
                      ${isCurrentMonthDay ? 'text-gray-800' : 'text-gray-400'}
                      ${isTodayDate ? 'text-breathe-blue-700 font-bold' : ''}
                    `}>
                      {date?.getDate()}
                    </div>
                    {dateTodos.length > 0 && (
                      <div className="flex-1 flex flex-col gap-1 overflow-hidden">
                        {dateTodos.slice(0, 2).map((todo) => (
                          <div
                            key={todo.id}
                            className="text-xs px-1.5 py-0.5 bg-breathe-purple-500 text-white rounded truncate"
                            title={todo.content}
                          >
                            {todo.content}
                          </div>
                        ))}
                        {dateTodos.length > 2 && (
                          <div className="text-xs text-breathe-purple-600 font-medium">
                            +{dateTodos.length - 2}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* 说明 */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="mt-6 bg-white/80 backdrop-blur-sm rounded-lg p-4 shadow-sm"
      >
        <div className="flex items-start gap-4 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-breathe-blue-500 bg-breathe-blue-50 rounded"></div>
            <span>今天</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-breathe-purple-400 bg-breathe-purple-100 rounded"></div>
            <span>有待办事项</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-gray-200 bg-gray-100 rounded"></div>
            <span>其他月份</span>
          </div>
        </div>
        <p className="mt-3 text-gray-500">
          💡 提示：从待办事项列表可以拖拽待办事项到月历的日期块中（功能4待实现）
        </p>
      </motion.div>
    </div>
  )
}

