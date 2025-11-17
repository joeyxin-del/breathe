import { RecordType } from '../types'

/**
 * 内容识别算法：根据关键词自动识别内容类型
 */
export function detectContentType(content: string): RecordType {
  const text = content.trim().toLowerCase()
  
  // 检查前缀标记
  if (text.startsWith('#todo') || text.startsWith('#待办') || text.startsWith('#任务')) {
    return 'todo'
  }
  if (text.startsWith('#随笔') || text.startsWith('#essay') || text.startsWith('#思考')) {
    return 'essay'
  }
  if (text.startsWith('#心情') || text.startsWith('#mood') || text.startsWith('#感受')) {
    return 'mood'
  }
  if (text.startsWith('#笔记') || text.startsWith('#note')) {
    return 'note'
  }

  // 待办事项识别（高优先级）
  const todoKeywords = [
    // 动作词
    '做', '完成', '写', '准备', '提交', '发送', '检查', '修改', '更新', 
    '创建', '删除', '整理', '安排', '计划', '处理', '解决', '实现',
    // 任务标记
    'todo', '待办', '任务', '需要', '必须', '应该', '要',
    // 时间相关
    '今天', '明天', '本周', '下周', '截止', 'deadline', 'ddl'
  ]
  
  const hasTodoKeyword = todoKeywords.some(keyword => text.includes(keyword))
  if (hasTodoKeyword) {
    return 'todo'
  }

  // 思想随笔识别
  const essayKeywords = [
    '我想', '觉得', '认为', '思考', '反思', '感悟', '随笔', '记录', 
    '想法', '思考：', '感悟：', '为什么', '如何', '怎样'
  ]
  
  const hasEssayKeyword = essayKeywords.some(keyword => text.includes(keyword))
  if (hasEssayKeyword) {
    return 'essay'
  }

  // 心情记录识别
  const moodKeywords = [
    '开心', '高兴', '快乐', '难过', '悲伤', '焦虑', '紧张', '平静', 
    '放松', '兴奋', '疲惫', '心情', '感受', '感觉', '情绪'
  ]
  
  const moodEmojis = ['😊', '😢', '😰', '😌', '😴', '🤔', '💪', '😄', '😔', '😅']
  const hasMoodKeyword = moodKeywords.some(keyword => text.includes(keyword))
  const hasMoodEmoji = moodEmojis.some(emoji => content.includes(emoji))
  
  if (hasMoodKeyword || hasMoodEmoji) {
    return 'mood'
  }

  // 默认归类为笔记
  return 'note'
}

/**
 * 获取内容类型的显示名称
 */
export function getTypeLabel(type: RecordType): string {
  const labels: Record<RecordType, string> = {
    todo: '待办',
    essay: '随笔',
    mood: '心情',
    note: '笔记'
  }
  return labels[type]
}

/**
 * 获取内容类型的颜色类名
 */
export function getTypeColorClass(type: RecordType): string {
  const colors: Record<RecordType, string> = {
    todo: 'bg-breathe-blue-500',      // 蓝色
    essay: 'bg-breathe-green-500',    // 绿色
    mood: 'bg-orange-500',            // 橙色
    note: 'bg-gray-500'                // 灰色
  }
  return colors[type]
}

/**
 * 获取内容类型的边框颜色类名
 */
export function getTypeBorderClass(type: RecordType): string {
  const colors: Record<RecordType, string> = {
    todo: 'border-breathe-blue-500',
    essay: 'border-breathe-green-500',
    mood: 'border-orange-500',
    note: 'border-gray-500'
  }
  return colors[type]
}

/**
 * 判断是否为待办事项
 */
export function isTodoType(type: RecordType): boolean {
  return type === 'todo'
}

