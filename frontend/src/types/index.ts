export interface RhythmStatus {
  now: string
  timezone: string
  semester_index: number
  semester_progress: number
  project_index: number
  project_progress: number
  week_index: number
  week_progress: number
  day_index: number
  day_progress: number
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

