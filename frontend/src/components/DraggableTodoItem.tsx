import { useDraggable } from '@dnd-kit/core'
import { motion } from 'framer-motion'
import { GripVertical } from 'lucide-react'
import { Record } from '../types'

interface DraggableTodoItemProps {
  todo: Record
  onDelete?: (id: string) => void
  formatTime?: (isoString: string) => string
}

export default function DraggableTodoItem({ 
  todo, 
  onDelete, 
  formatTime 
}: DraggableTodoItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: `todo-${todo.id}`, // 使用todo-前缀以区分
    data: {
      record: todo,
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
      initial={{ opacity: 0, y: -10 }}
      animate={{ 
        opacity: isDragging ? 0.5 : 1,
        scale: isDragging ? 0.95 : 1,
      }}
      className={`
        group flex items-start gap-3 p-3 bg-gray-50 rounded-lg 
        hover:bg-gray-100 transition-colors cursor-grab active:cursor-grabbing
        ${isDragging ? 'shadow-lg z-50' : ''}
      `}
    >
      <GripVertical className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-gray-800 break-words">{todo.content}</p>
        {formatTime && (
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
        )}
      </div>
      {onDelete && (
        <button
          onClick={(e) => {
            e.stopPropagation()
            onDelete(todo.id)
          }}
          className="opacity-0 group-hover:opacity-100 transition-opacity p-1 text-gray-400 hover:text-red-500"
          title="删除"
        >
          ×
        </button>
      )}
    </motion.div>
  )
}

