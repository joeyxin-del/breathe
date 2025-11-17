import { Todo, TodosData } from '../types'

const STORAGE_KEY = 'breathe_todos'

/**
 * 生成唯一的Todo ID
 */
export function generateTodoId(): string {
  const now = new Date()
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '')
  const timeStr = now.getTime().toString().slice(-6)
  return `todo_${dateStr}_${timeStr}`
}

/**
 * 从localStorage读取待办事项
 */
export function loadTodos(): Todo[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    if (!data) return []
    
    const parsed: TodosData = JSON.parse(data)
    return parsed.todos || []
  } catch (error) {
    console.error('Failed to load todos:', error)
    return []
  }
}

/**
 * 保存待办事项到localStorage
 */
export function saveTodos(todos: Todo[]): void {
  try {
    const data: TodosData = {
      todos,
      lastUpdated: new Date().toISOString()
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (error) {
    console.error('Failed to save todos:', error)
  }
}

/**
 * 添加新的待办事项
 */
export function addTodo(content: string): Todo {
  const todo: Todo = {
    id: generateTodoId(),
    content: content.trim(),
    createdAt: new Date().toISOString(),
    status: 'pending',
    scheduledDate: null,
    completed: false
  }
  
  const todos = loadTodos()
  todos.unshift(todo) // 最新在上
  saveTodos(todos)
  
  return todo
}

/**
 * 删除待办事项
 */
export function deleteTodo(id: string): void {
  const todos = loadTodos()
  const filtered = todos.filter(todo => todo.id !== id)
  saveTodos(filtered)
}

/**
 * 更新待办事项
 */
export function updateTodo(id: string, updates: Partial<Todo>): void {
  const todos = loadTodos()
  const index = todos.findIndex(todo => todo.id === id)
  
  if (index !== -1) {
    todos[index] = { ...todos[index], ...updates }
    saveTodos(todos)
  }
}

