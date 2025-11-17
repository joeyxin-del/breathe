export interface RhythmStatus {
  now: string
  timezone: string
  semester_index: number
  semester_progress: number
  semester_day?: number  // 学期内的第几天
  project_index: number
  project_progress: number
  project_day?: number  // 项目内的第几天
  week_index: number
  week_progress: number
  week_day?: number  // 周内的第几天（1=周一）
  day_index: number
  day_progress: number
  day_hour?: number  // 一天中的第几个小时
  is_low_intensity_today: boolean
}

export interface RhythmEvent {
  timestamp: string
  crossed_boundaries: string[]
  project_index: number
  week_index: number
  is_low_intensity_today: boolean
}

export interface Config {
  timezone: string
  semester_months: number
  project_months: number
  project_override_months: number | null
  low_intensity_weekdays: number[]
  block_minutes: number
  data_dir: string
  anchor_date: string
}

export interface Todo {
  id: string
  content: string
  createdAt: string
  status: 'pending' | 'scheduled'
  scheduledDate: string | null
  completed: boolean
}

export interface TodosData {
  todos: Todo[]
  lastUpdated: string
}

