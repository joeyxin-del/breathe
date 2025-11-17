import { RhythmStatus } from '../types'
import { loadRecords, getRecordsByDate } from './recordStorage'
import { Record } from '../types'

export interface AnalysisData {
  rhythm: {
    semester: { index: number; progress: number; days: number }
    project: { index: number; progress: number; days: number }
    week: { index: number; progress: number; dayOfWeek: number }
    day: { progress: number; hour: number }
    isLowIntensityToday: boolean
  }
  records: {
    todos: Record[]
    essays: Record[]
    moods: Record[]
    notes: Record[]
    total: number
    byDate: { [date: string]: Record[] }
  }
  stats: {
    todoCompletionRate: number
    moodTrend: 'positive' | 'neutral' | 'negative'
    activityDensity: number
    focusAreas: string[]
  }
  period: {
    semesterStart: string
    projectStart: string
    weekStart: string
    currentDate: string
  }
}

/**
 * 聚合分析数据
 */
export function aggregateAnalysisData(status: RhythmStatus): AnalysisData {
  const allRecords = loadRecords()
  const currentDate = new Date(status.now)
  const currentDateStr = currentDate.toISOString().split('T')[0]

  // 计算周期开始日期
  const semesterStart = calculatePeriodStart(currentDate, status.semester_index, 6)
  const projectStart = calculatePeriodStart(currentDate, status.project_index, 2)
  const weekStart = calculateWeekStart(currentDate)

  // 筛选周期内的记录
  const periodRecords = allRecords.filter(record => {
    if (!record.scheduledDate) return false
    const recordDate = new Date(record.scheduledDate)
    return recordDate >= semesterStart
  })

  // 按类型分类
  const todos = periodRecords.filter(r => r.type === 'todo')
  const essays = periodRecords.filter(r => r.type === 'essay')
  const moods = periodRecords.filter(r => r.type === 'mood')
  const notes = periodRecords.filter(r => r.type === 'note')

  // 按日期分组
  const byDate: { [date: string]: Record[] } = {}
  periodRecords.forEach(record => {
    if (record.scheduledDate) {
      if (!byDate[record.scheduledDate]) {
        byDate[record.scheduledDate] = []
      }
      byDate[record.scheduledDate].push(record)
    }
  })

  // 计算统计信息
  const completedTodos = todos.filter(t => t.completed).length
  const todoCompletionRate = todos.length > 0 
    ? (completedTodos / todos.length) * 100 
    : 0

  // 分析心情趋势
  const moodTrend = analyzeMoodTrend(moods)

  // 计算活动密度（每天平均记录数）
  const daysInPeriod = Math.ceil((currentDate.getTime() - semesterStart.getTime()) / (1000 * 60 * 60 * 24))
  const activityDensity = daysInPeriod > 0 ? periodRecords.length / daysInPeriod : 0

  // 提取关注领域（从记录内容中提取关键词）
  const focusAreas = extractFocusAreas([...todos, ...essays, ...notes])

  return {
    rhythm: {
      semester: {
        index: status.semester_index,
        progress: status.semester_progress,
        days: status.semester_day || Math.floor(status.semester_progress * 180)
      },
      project: {
        index: status.project_index,
        progress: status.project_progress,
        days: status.project_day || Math.floor(status.project_progress * 60)
      },
      week: {
        index: status.week_index,
        progress: status.week_progress,
        dayOfWeek: status.week_day || Math.floor(status.week_progress * 7)
      },
      day: {
        progress: status.day_progress,
        hour: status.day_hour || Math.floor(status.day_progress * 24)
      },
      isLowIntensityToday: status.is_low_intensity_today
    },
    records: {
      todos,
      essays,
      moods,
      notes,
      total: periodRecords.length,
      byDate
    },
    stats: {
      todoCompletionRate,
      moodTrend,
      activityDensity,
      focusAreas
    },
    period: {
      semesterStart: semesterStart.toISOString().split('T')[0],
      projectStart: projectStart.toISOString().split('T')[0],
      weekStart: weekStart.toISOString().split('T')[0],
      currentDate: currentDateStr
    }
  }
}

/**
 * 计算周期开始日期
 * 简化计算：基于当前日期和周期索引反推
 */
function calculatePeriodStart(currentDate: Date, periodIndex: number, monthsPerPeriod: number): Date {
  // 简化计算：从当前日期往前推
  const start = new Date(currentDate)
  const totalMonths = periodIndex * monthsPerPeriod
  start.setMonth(start.getMonth() - totalMonths)
  
  // 调整到周期开始（月初）
  const daysIntoMonth = currentDate.getDate() - 1
  const daysInPeriod = monthsPerPeriod * 30
  const daysOffset = daysIntoMonth % daysInPeriod
  start.setDate(start.getDate() - daysOffset)
  
  return start
}

/**
 * 计算本周开始日期（周一）
 */
function calculateWeekStart(date: Date): Date {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1) // 调整为周一
  return new Date(d.setDate(diff))
}

/**
 * 分析心情趋势
 */
function analyzeMoodTrend(moods: Record[]): 'positive' | 'neutral' | 'negative' {
  if (moods.length === 0) return 'neutral'

  const positiveKeywords = ['开心', '高兴', '快乐', '兴奋', '放松', '平静', '😊', '😄', '💪']
  const negativeKeywords = ['难过', '悲伤', '焦虑', '紧张', '疲惫', '😢', '😰', '😔']

  let positiveCount = 0
  let negativeCount = 0

  moods.forEach(mood => {
    const content = mood.content.toLowerCase()
    if (positiveKeywords.some(kw => content.includes(kw))) {
      positiveCount++
    } else if (negativeKeywords.some(kw => content.includes(kw))) {
      negativeCount++
    }
  })

  if (positiveCount > negativeCount) return 'positive'
  if (negativeCount > positiveCount) return 'negative'
  return 'neutral'
}

/**
 * 提取关注领域（简单关键词提取）
 */
function extractFocusAreas(records: Record[]): string[] {
  const keywords: { [key: string]: number } = {}
  
  const commonKeywords = [
    '项目', '工作', '学习', '研究', '设计', '开发', '写作', '阅读',
    '运动', '健康', '生活', '家庭', '朋友', '旅行', '音乐', '艺术'
  ]

  records.forEach(record => {
    const content = record.content.toLowerCase()
    commonKeywords.forEach(kw => {
      if (content.includes(kw.toLowerCase())) {
        keywords[kw] = (keywords[kw] || 0) + 1
      }
    })
  })

  // 返回出现频率最高的前5个
  return Object.entries(keywords)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([kw]) => kw)
}

/**
 * 格式化分析数据为提示词
 */
export function formatAnalysisPrompt(data: AnalysisData): string {
  const { rhythm, records, stats, period } = data

  const recentRecords = [
    ...records.todos.slice(0, 5),
    ...records.essays.slice(0, 3),
    ...records.moods.slice(0, 3)
  ]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 10)
    .map(r => `- [${r.type}] ${r.content}`)
    .join('\n')

  return `请分析以下用户数据：

【时间节奏】
- 学期进度：第 ${rhythm.semester.index + 1} 学期，已完成 ${(rhythm.semester.progress * 100).toFixed(1)}%
- 项目进度：第 ${rhythm.project.index + 1} 个项目，已完成 ${(rhythm.project.progress * 100).toFixed(1)}%
- 周进度：第 ${rhythm.week.index + 1} 周，已完成 ${(rhythm.week.progress * 100).toFixed(1)}%，周${['一', '二', '三', '四', '五', '六', '日'][rhythm.week.dayOfWeek - 1]}
- 日进度：已完成 ${(rhythm.day.progress * 100).toFixed(1)}%，当前是第 ${rhythm.day.hour} 小时
- 今天是否为低强度日：${rhythm.isLowIntensityToday ? '是' : '否'}

【周期内记录统计】
- 待办事项：${records.todos.length} 条，完成率 ${stats.todoCompletionRate.toFixed(1)}%
- 思想随笔：${records.essays.length} 条
- 心情记录：${records.moods.length} 条，趋势：${stats.moodTrend === 'positive' ? '积极' : stats.moodTrend === 'negative' ? '消极' : '中性'}
- 笔记：${records.notes.length} 条
- 总记录数：${records.total} 条
- 活动密度：平均每天 ${stats.activityDensity.toFixed(1)} 条记录

【最近记录内容】（最近10条）
${recentRecords || '暂无记录'}

【关注领域】
${stats.focusAreas.length > 0 ? stats.focusAreas.join('、') : '暂无明显关注领域'}

【时间范围】
- 学期开始：${period.semesterStart}
- 项目开始：${period.projectStart}
- 本周开始：${period.weekStart}
- 当前日期：${period.currentDate}

请基于以上信息，用温暖、理解、鼓励的语气，提供：
1. 处境分析：用2-3段话描述用户当前的整体状态
2. 心理状态：分析情绪、压力、能量水平
3. 节奏洞察：指出节奏中的亮点和需要注意的地方
4. 行动建议：给出3-5条具体的下一步建议

请用中文回答，格式清晰，每条建议单独列出。`
}

