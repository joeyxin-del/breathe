import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, useDroppable } from '@dnd-kit/core'
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Home, List } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Todo } from '../types'
import { loadTodos, updateTodo, deleteTodo } from '../utils/todoStorage'
import DraggableTodoItem from '../components/DraggableTodoItem'

// 可放置的日期块组件
function DroppableDateCell({ 
  date, 
  children, 
  isCurrentMonth, 
  isToday, 
  dateTodos 
}: { 
  date: Date | null
  children: React.ReactNode
  isCurrentMonth: boolean
  isToday: boolean
  dateTodos: Todo[]
}) {
  const dateStr = date ? date.toISOString().split('T')[0] : ''
  const { setNodeRef, isOver } = useDroppable({
    id: `date-${dateStr}`,
    data: {
      date: dateStr,
      dateObj: date,
    },
  })

  return (
    <div
      ref={setNodeRef}
      className={`
        aspect-square p-2 rounded-lg border-2 transition-all
        ${isCurrentMonth 
          ? 'bg-gray-50 border-gray-200 hover:border-breathe-purple-300 hover:bg-breathe-purple-50' 
          : 'bg-gray-100/50 border-gray-100 text-gray-400'
        }
        ${isToday 
          ? 'border-breathe-blue-500 bg-breathe-blue-50 ring-2 ring-breathe-blue-200' 
          : ''
        }
        ${dateTodos.length > 0 
          ? 'border-breathe-purple-400 bg-breathe-purple-100' 
          : ''
        }
        ${isOver 
          ? 'border-breathe-purple-500 bg-breathe-purple-200 ring-2 ring-breathe-purple-300' 
          : ''
        }
      `}
    >
      {children}
    </div>
  )
}

export default function Calendar() {
  const navigate = useNavigate()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [todos, setTodos] = useState<Todo[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [showTodoList, setShowTodoList] = useState(true)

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

  // 获取待安排的待办事项
  const pendingTodos = useMemo(() => {
    return todos.filter(todo => !todo.scheduledDate && !todo.completed)
  }, [todos])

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

  // 拖拽开始
  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }

  // 拖拽结束
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    
    if (!over) {
      setActiveId(null)
      return
    }

    const todoId = active.id as string
    const overId = over.id as string

    // 检查是否拖拽到日期块
    if (overId.startsWith('date-')) {
      const dateStr = overId.replace('date-', '')
      if (dateStr) {
        // 更新待办事项的关联日期
        updateTodo(todoId, {
          scheduledDate: dateStr,
          status: 'scheduled',
        })
        
        // 刷新列表
        setTodos(loadTodos())
        window.dispatchEvent(new Event('todoUpdated'))
      }
    }

    setActiveId(null)
  }

  // 获取正在拖拽的待办事项
  const activeTodo = activeId ? todos.find(t => t.id === activeId) : null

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

  const handleDeleteTodo = (id: string) => {
    deleteTodo(id)
    setTodos(loadTodos())
    window.dispatchEvent(new Event('todoUpdated'))
  }

  const monthNames = [
    '一月', '二月', '三月', '四月', '五月', '六月',
    '七月', '八月', '九月', '十月', '十一月', '十二月'
  ]

  const weekDayNames = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']

  return (
    <DndContext onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 左侧主内容区 */}
          <div className="lg:col-span-2 space-y-6">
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
                      <DroppableDateCell
                        key={`${date?.getTime() || index}-${currentDate.getTime()}`}
                        date={date}
                        isCurrentMonth={isCurrentMonthDay}
                        isToday={isTodayDate}
                        dateTodos={dateTodos}
                      >
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          transition={{ delay: index * 0.01 }}
                          className="flex flex-col h-full"
                        >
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
                        </motion.div>
                      </DroppableDateCell>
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
              className="bg-white/80 backdrop-blur-sm rounded-lg p-4 shadow-sm"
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
                💡 提示：从右侧待办事项列表拖拽待办事项到月历的日期块中即可安排时间
              </p>
            </motion.div>
          </div>

          {/* 右侧待办事项列表 */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="sticky top-8"
            >
              <div className="bg-white/80 backdrop-blur-sm rounded-lg p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                    <List className="w-5 h-5 text-breathe-purple-500" />
                    待安排事项
                  </h2>
                  <button
                    onClick={() => setShowTodoList(!showTodoList)}
                    className="text-sm text-gray-500 hover:text-gray-700"
                  >
                    {showTodoList ? '收起' : '展开'}
                  </button>
                </div>
                
                {showTodoList && (
                  <div className="space-y-2 max-h-[600px] overflow-y-auto">
                    {pendingTodos.length === 0 ? (
                      <div className="text-center py-8 text-gray-400">
                        <p>暂无待安排事项</p>
                        <p className="text-sm mt-2">所有待办事项都已安排</p>
                      </div>
                    ) : (
                      pendingTodos.map((todo) => (
                        <DraggableTodoItem
                          key={todo.id}
                          todo={todo}
                          onDelete={handleDeleteTodo}
                          formatTime={formatTime}
                        />
                      ))
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* 拖拽时的覆盖层 */}
      <DragOverlay>
        {activeTodo ? (
          <div className="p-3 bg-white rounded-lg shadow-lg border-2 border-breathe-purple-500 max-w-xs">
            <p className="text-gray-800">{activeTodo.content}</p>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}

