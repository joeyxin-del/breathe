import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { RefreshCw, Clock, Calendar } from 'lucide-react'
import { RhythmStatus, RhythmEvent } from '../types'
import { fetchStatus, fetchEvents } from '../utils/api'
import RhythmRings from '../components/RhythmRings'
import RecordInput from '../components/TodoInput'
import TodoList from '../components/TodoList'

export default function Dashboard() {
  const [status, setStatus] = useState<RhythmStatus | null>(null)
  const [events, setEvents] = useState<RhythmEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())

  const loadData = async () => {
    try {
      setLoading(true)
      const [statusData, eventsData] = await Promise.all([
        fetchStatus(),
        fetchEvents(10),
      ])
      setStatus(statusData)
      setEvents(eventsData)
      setLastUpdate(new Date())
    } catch (error) {
      console.error('Failed to load data:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
    // 每30秒自动刷新
    const interval = setInterval(loadData, 30000)
    return () => clearInterval(interval)
  }, [])

  if (loading || !status) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        >
          <RefreshCw className="w-8 h-8 text-breathe-blue-500" />
        </motion.div>
      </div>
    )
  }

  const formatTime = (isoString: string) => {
    const date = new Date(isoString)
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  }

  const getStatusDescription = () => {
    const semester = status.semester_index + 1
    const project = status.project_index + 1
    const week = status.week_index + 1
    
    // 获取周期内的天数（如果后端没有提供，则根据 progress 计算）
    const semesterDay = status.semester_day || Math.floor(status.semester_progress * 180) + 1
    const projectDay = status.project_day || Math.floor(status.project_progress * 60) + 1
    const weekDay = status.week_day || Math.floor(status.week_progress * 7) + 1
    
    // 一天中的小时数（取整数部分）
    const dayHour = status.day_hour !== undefined 
      ? Math.floor(status.day_hour) 
      : Math.floor(status.day_progress * 24)
    
    // 周几的中文名称
    const weekDayNames = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    const weekDayName = weekDayNames[weekDay - 1] || `第${weekDay}天`

    return `🌿 当前处于第 ${semester} 学期的第 ${semesterDay} 天，项目 ${project} 的第 ${projectDay} 天，第 ${week} 周的${weekDayName}，一天中的第 ${dayHour} 小时。`
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 左侧主内容区 */}
        <div className="lg:col-span-2 space-y-8">
          {/* Header 区 */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center space-y-2"
          >
            <div className="flex items-center justify-center gap-3">
              <Clock className="w-5 h-5 text-breathe-blue-500" />
              <h1 className="text-3xl font-bold text-gray-800">
                {formatTime(status.now)}
              </h1>
            </div>
            <p className="text-sm text-gray-600">{status.timezone}</p>
          </motion.div>

          {/* Rhythm Rings 主视图 */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <RhythmRings status={status} />
          </motion.div>

          {/* 状态描述 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-center"
          >
            <p className="text-lg text-gray-700 leading-relaxed">
              {getStatusDescription()}
            </p>
          </motion.div>

          {/* 低强度提示 */}
          {status.is_low_intensity_today && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center justify-center gap-2 p-4 bg-breathe-green-100 rounded-lg"
            >
              <span className="text-2xl">🫧</span>
              <span className="text-breathe-green-700 font-medium">
                今天是低强度日，放松一下
              </span>
            </motion.div>
          )}

          {!status.is_low_intensity_today && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center justify-center gap-2 p-4 bg-breathe-blue-100 rounded-lg"
            >
              <span className="text-2xl">🔥</span>
              <span className="text-breathe-blue-700 font-medium">
                今天是专注日，保持节奏
              </span>
            </motion.div>
          )}

          {/* 事件摘要 */}
          {events.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white/80 backdrop-blur-sm rounded-lg p-6 shadow-sm"
            >
              <div className="flex items-center gap-2 mb-4">
                <Calendar className="w-5 h-5 text-breathe-purple-500" />
                <h2 className="text-xl font-semibold text-gray-800">最近事件</h2>
              </div>
              <div className="space-y-2">
                {events.map((event, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-gray-500">
                        {formatTime(event.timestamp)}
                      </span>
                      <div className="flex gap-1">
                        {event.crossed_boundaries.map((boundary) => (
                          <span
                            key={boundary}
                            className="px-2 py-1 text-xs font-medium bg-breathe-purple-100 text-breathe-purple-700 rounded"
                          >
                            {boundary}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="text-sm text-gray-600">
                      项目 {event.project_index + 1} · 周 {event.week_index + 1}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* 记录输入框 */}
          <RecordInput />

          {/* 控制栏 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="flex items-center justify-center gap-4"
          >
            <button
              onClick={loadData}
              className="flex items-center gap-2 px-4 py-2 bg-breathe-blue-500 text-white rounded-lg hover:bg-breathe-blue-600 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              刷新
            </button>
            <span className="text-sm text-gray-500">
              最后更新: {lastUpdate.toLocaleTimeString('zh-CN')}
            </span>
          </motion.div>
        </div>

        {/* 右侧待办事项列表 */}
        <div className="lg:col-span-1">
          <div className="sticky top-8">
            <TodoList />
          </div>
        </div>
      </div>
    </div>
  )
}

