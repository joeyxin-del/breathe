import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, useDroppable, useDraggable } from '@dnd-kit/core'
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Home, List, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Record } from '../types'
import { loadRecords, updateRecord, deleteRecord, getTodos, getRecordsByDate } from '../utils/recordStorage'
import { getTypeColorClass } from '../utils/contentDetector'
import DraggableTodoItem from '../components/DraggableTodoItem'
import RecordDetailModal from '../components/RecordDetailModal'

// 可拖拽的月历条目组件
function DraggableRecordItem({ 
  record, 
  onDelete, 
  onClick 
}: { 
  record: Record
  onDelete: (id: string) => void
  onClick: () => void
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: `record-${record.id}`,
    data: {
      record,
    },
  })

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      onClick={onClick}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ 
        opacity: isDragging ? 0.5 : 1,
        scale: isDragging ? 0.95 : 1,
      }}
      className={`
        group relative text-xs px-1.5 py-0.5 rounded truncate cursor-grab active:cursor-grabbing
        ${getTypeColorClass(record.type)} text-white
        ${isDragging ? 'shadow-lg z-50' : ''}
        hover:opacity-90
      `}
      title={record.content}
    >
      {record.content}
      <button
        onClick={(e) => {
          e.stopPropagation()
          onDelete(record.id)
        }}
        className="absolute -top-1 -right-1 opacity-0 group-hover:opacity-100 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-[10px] hover:bg-red-600 transition-opacity"
        title="删除"
      >
        <X className="w-3 h-3" />
      </button>
    </motion.div>
  )
}

// 可放置的日期块组件
function DroppableDateCell({ 
  date, 
  children, 
  isCurrentMonth, 
  isToday, 
  dateRecords 
}: { 
  date: Date | null
  children: React.ReactNode
  isCurrentMonth: boolean
  isToday: boolean
  dateRecords: Record[]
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
        ${dateRecords.length > 0 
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
  const [records, setRecords] = useState<Record[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [showTodoList, setShowTodoList] = useState(true)
  const [selectedRecord, setSelectedRecord] = useState<Record | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    // 加载记录
    const refreshRecords = () => {
      setRecords(loadRecords())
    }
    
    refreshRecords()
    
    // 监听记录更新
    const handleRecordUpdate = () => {
      refreshRecords()
    }
    
    window.addEventListener('recordUpdated', handleRecordUpdate)
    window.addEventListener('todoUpdated', handleRecordUpdate) // 兼容旧事件
    window.addEventListener('storage', handleRecordUpdate)
    
    return () => {
      window.removeEventListener('recordUpdated', handleRecordUpdate)
      window.removeEventListener('todoUpdated', handleRecordUpdate)
      window.removeEventListener('storage', handleRecordUpdate)
    }
  }, [])

  // 获取待安排的待办事项
  const pendingTodos = useMemo(() => {
    return getTodos().filter(todo => !todo.scheduledDate && !todo.completed)
  }, [records])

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

  // 获取某一天的所有记录
  const getRecordsForDate = (date: Date | null): Record[] => {
    if (!date) return []
    const dateStr = date.toISOString().split('T')[0]
    return getRecordsByDate(dateStr)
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

    const activeIdStr = active.id as string
    const overId = over.id as string

    // 检查是否从记录拖拽（record-xxx 或 todo-xxx）
    if (activeIdStr.startsWith('record-') || activeIdStr.startsWith('todo-')) {
      const recordId = activeIdStr.replace('record-', '').replace('todo-', '')
      const record = records.find(r => r.id === recordId)
      
      if (record && overId.startsWith('date-')) {
        const dateStr = overId.replace('date-', '')
        if (dateStr) {
          // 更新记录的关联日期
          updateRecord(recordId, {
            scheduledDate: dateStr,
            status: record.type === 'todo' ? 'scheduled' : null,
          })
          
          // 刷新列表
          setRecords(loadRecords())
          window.dispatchEvent(new Event('recordUpdated'))
        }
      }
    }

    setActiveId(null)
  }

  // 获取正在拖拽的记录
  const activeRecord = activeId 
    ? (activeId.toString().startsWith('record-') || activeId.toString().startsWith('todo-')
        ? records.find(r => r.id === activeId.toString().replace('record-', '').replace('todo-', ''))
        : null)
    : null

  const handleDeleteRecord = (id: string) => {
    if (confirm('确定要删除这条记录吗？')) {
      deleteRecord(id)
      setRecords(loadRecords())
      window.dispatchEvent(new Event('recordUpdated'))
    }
  }

  const handleClickRecord = (record: Record) => {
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
                    const dateRecords = getRecordsForDate(date)
                    const isCurrentMonthDay = isCurrentMonth(date)
                    const isTodayDate = isToday(date)
                    
                    return (
                      <DroppableDateCell
                        key={`${date?.getTime() || index}-${currentDate.getTime()}`}
                        date={date}
                        isCurrentMonth={isCurrentMonthDay}
                        isToday={isTodayDate}
                        dateRecords={dateRecords}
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
                          {dateRecords.length > 0 && (
                            <div className="flex-1 flex flex-col gap-1 overflow-hidden">
                              {dateRecords.slice(0, 3).map((record) => (
                                <DraggableRecordItem
                                  key={record.id}
                                  record={record}
                                  onDelete={handleDeleteRecord}
                                  onClick={() => handleClickRecord(record)}
                                />
                              ))}
                              {dateRecords.length > 3 && (
                                <div className="text-xs text-breathe-purple-600 font-medium">
                                  +{dateRecords.length - 3}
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
        {activeRecord ? (
          <div className={`p-3 rounded-lg shadow-lg border-2 max-w-xs ${getTypeColorClass(activeRecord.type)} text-white`}>
            <p>{activeRecord.content}</p>
          </div>
        ) : null}
      </DragOverlay>
      
      {/* 详情悬浮窗 */}
      <RecordDetailModal
        record={selectedRecord}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onUpdate={() => {
          setRecords(loadRecords())
        }}
      />
    </DndContext>
  )
}

