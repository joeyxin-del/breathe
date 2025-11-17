import { Record, RecordsData, RecordType } from '../types'
import { detectContentType } from './contentDetector'

const STORAGE_KEY = 'breathe_records'
const LEGACY_STORAGE_KEY = 'breathe_todos'  // 兼容旧数据

/**
 * 生成唯一的Record ID
 */
export function generateRecordId(): string {
  const now = new Date()
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '')
  const timeStr = now.getTime().toString().slice(-6)
  return `record_${dateStr}_${timeStr}`
}

/**
 * 从localStorage读取记录（兼容旧数据）
 */
export function loadRecords(): Record[] {
  try {
    // 先尝试读取新格式
    const data = localStorage.getItem(STORAGE_KEY)
    if (data) {
      const parsed: RecordsData = JSON.parse(data)
      return parsed.records || []
    }
    
    // 兼容旧格式（Todo）
    const legacyData = localStorage.getItem(LEGACY_STORAGE_KEY)
    if (legacyData) {
      const parsed = JSON.parse(legacyData)
      if (parsed.todos && Array.isArray(parsed.todos)) {
        // 迁移旧数据
        const records: Record[] = parsed.todos.map((todo: any) => ({
          id: todo.id || generateRecordId(),
          content: todo.content,
          type: 'todo' as RecordType,
          createdAt: todo.createdAt || new Date().toISOString(),
          scheduledDate: todo.scheduledDate || null,
          status: todo.status || 'pending',
          completed: todo.completed || false,
          autoDetected: false
        }))
        
        // 保存为新格式
        saveRecords(records)
        // 删除旧数据
        localStorage.removeItem(LEGACY_STORAGE_KEY)
        
        return records
      }
    }
    
    return []
  } catch (error) {
    console.error('Failed to load records:', error)
    return []
  }
}

/**
 * 保存记录到localStorage
 */
export function saveRecords(records: Record[]): void {
  try {
    const data: RecordsData = {
      records,
      lastUpdated: new Date().toISOString()
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (error) {
    console.error('Failed to save records:', error)
  }
}

/**
 * 添加新记录（自动识别类型）
 */
export function addRecord(
  content: string, 
  type?: RecordType,
  scheduledDate?: string | null
): Record {
  const detectedType = type || detectContentType(content)
  const now = new Date()
  
  // 非待办类型默认关联到当前日期
  const defaultDate = detectedType !== 'todo' 
    ? now.toISOString().split('T')[0] 
    : scheduledDate || null
  
  const record: Record = {
    id: generateRecordId(),
    content: content.trim(),
    type: detectedType,
    createdAt: now.toISOString(),
    scheduledDate: defaultDate,
    status: detectedType === 'todo' ? 'pending' : null,
    completed: false,
    autoDetected: !type
  }
  
  const records = loadRecords()
  records.unshift(record) // 最新在上
  saveRecords(records)
  
  return record
}

/**
 * 删除记录
 */
export function deleteRecord(id: string): void {
  const records = loadRecords()
  const filtered = records.filter(record => record.id !== id)
  saveRecords(filtered)
}

/**
 * 更新记录
 */
export function updateRecord(id: string, updates: Partial<Record>): void {
  const records = loadRecords()
  const index = records.findIndex(record => record.id === id)
  
  if (index !== -1) {
    records[index] = { ...records[index], ...updates }
    saveRecords(records)
  }
}

/**
 * 获取待办事项（仅type为todo的记录）
 */
export function getTodos(): Record[] {
  return loadRecords().filter(record => record.type === 'todo' && !record.completed)
}

/**
 * 获取某日期的所有记录
 */
export function getRecordsByDate(date: string): Record[] {
  return loadRecords().filter(record => record.scheduledDate === date)
}

