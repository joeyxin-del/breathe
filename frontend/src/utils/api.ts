import { RhythmStatus, RhythmEvent } from '../types'

// 数据文件URL配置
// 开发环境：使用数据服务器 (http://localhost:8000)
// 生产环境：使用配置的路径或默认 /data
const DATA_BASE_URL = import.meta.env.VITE_DATA_URL || 
  (import.meta.env.DEV ? 'http://localhost:8000' : '/data')

export async function fetchStatus(): Promise<RhythmStatus> {
  try {
    const response = await fetch(`${DATA_BASE_URL}/status.json?t=${Date.now()}`)
    if (!response.ok) {
      throw new Error('Failed to fetch status')
    }
    return await response.json()
  } catch (error) {
    console.error('Error fetching status:', error)
    throw error
  }
}

export async function fetchEvents(limit: number = 10): Promise<RhythmEvent[]> {
  try {
    const response = await fetch(`${DATA_BASE_URL}/events.log.jsonl?t=${Date.now()}`)
    if (!response.ok) {
      return []
    }
    const text = await response.text()
    const lines = text.trim().split('\n').filter(Boolean)
    const events: RhythmEvent[] = lines
      .slice(-limit)
      .map(line => JSON.parse(line))
      .reverse()
    return events
  } catch (error) {
    console.error('Error fetching events:', error)
    return []
  }
}

