import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { RhythmStatus } from '../types'

interface RhythmRingsProps {
  status: RhythmStatus
}

interface RingConfig {
  progress: number
  label: string
  color: string
  size: number
  strokeWidth: number
}

export default function RhythmRings({ status }: RhythmRingsProps) {
  const navigate = useNavigate()
  
  const rings: RingConfig[] = [
    {
      progress: status.semester_progress,
      label: 'Semester',
      color: '#0ea5e9', // breathe-blue-500
      size: 320,
      strokeWidth: 12,
    },
    {
      progress: status.project_progress,
      label: 'Project',
      color: '#22c55e', // breathe-green-500
      size: 260,
      strokeWidth: 10,
    },
    {
      progress: status.week_progress,
      label: 'Week',
      color: '#a855f7', // breathe-purple-500
      size: 200,
      strokeWidth: 8,
    },
    {
      progress: status.day_progress,
      label: 'Day',
      color: '#f59e0b', // amber-500
      size: 140,
      strokeWidth: 6,
    },
  ]

  const centerSize = 100
  const containerSize = rings[0].size + 40
  const center = rings[0].size / 2 + 20

  return (
    <div className="flex items-center justify-center py-8 w-full">
      <div className="relative mx-auto" style={{ width: containerSize, height: containerSize }}>
        {rings.map((ring) => {
          const radius = (ring.size - ring.strokeWidth) / 2
          const circumference = 2 * Math.PI * radius
          const offset = circumference * (1 - ring.progress)

          return (
            <svg
              key={ring.label}
              className="absolute top-0 left-0 transform -rotate-90"
              width={containerSize}
              height={containerSize}
            >
              {/* 背景圆环 */}
              <circle
                cx={center}
                cy={center}
                r={radius}
                fill="none"
                stroke="rgba(0, 0, 0, 0.1)"
                strokeWidth={ring.strokeWidth}
              />
              {/* 进度圆环 */}
              <motion.circle
                cx={center}
                cy={center}
                r={radius}
                fill="none"
                stroke={ring.color}
                strokeWidth={ring.strokeWidth}
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: offset }}
                transition={{ duration: 1, ease: 'easeOut' }}
              />
            </svg>
          )
        })}

        {/* 标签和百分比 */}
        <div className="absolute inset-0 pointer-events-none">
          {rings.map((ring, index) => {
            const angle = (ring.progress * 360 - 90) * (Math.PI / 180)
            const center = rings[0].size / 2 + 20
            const radius = (ring.size - ring.strokeWidth) / 2 + 30
            const x = center + radius * Math.cos(angle)
            const y = center + radius * Math.sin(angle)

            return (
              <motion.div
                key={ring.label}
                className="absolute"
                style={{
                  left: x,
                  top: y,
                  transform: 'translate(-50%, -50%)',
                }}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="text-center whitespace-nowrap">
                  <div className="text-xs font-medium" style={{ color: ring.color }}>
                    {ring.label}
                  </div>
                  <div className="text-xs text-gray-500">
                    {(ring.progress * 100).toFixed(1)}%
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* 中心显示 - 可点击（放在最后以确保在最上层） */}
        <motion.div
          className="absolute cursor-pointer z-50"
          style={{
            left: center - centerSize / 2,
            top: center - centerSize / 2,
            width: centerSize,
            height: centerSize,
          }}
          animate={{ scale: [1, 1.02, 1] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={(e) => {
            e.stopPropagation()
            console.log('点击Breathe图标，准备跳转')
            navigate('/breathe')
          }}
          title="点击进行AI分析"
        >
          <div className="w-full h-full rounded-full bg-gradient-to-br from-breathe-blue-200 to-breathe-purple-200 flex items-center justify-center shadow-lg hover:shadow-xl transition-shadow">
            <div className="text-center">
              <div className="text-2xl mb-1">🌬️</div>
              <div className="text-xs text-gray-600 font-medium">Breathe</div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

