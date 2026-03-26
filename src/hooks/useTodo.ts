import { useState, useCallback } from 'react'

export interface TodoItem {
  id: string
  text: string
  done: boolean
  createdAt: number
}

export const useTodo = () => {
  const [todos, setTodos] = useState<TodoItem[]>([])

  const addTodo = useCallback((text: string) => {
    if (!text.trim()) return
    setTodos(prev => [
      ...prev,
      {
        id: crypto.randomUUID(),
        text: text.trim(),
        done: false,
        createdAt: Date.now(),
      },
    ])
  }, [])

  const toggleTodo = useCallback((id: string) => {
    setTodos(prev =>
      prev.map(t => (t.id === id ? { ...t, done: !t.done } : t))
    )
  }, [])

  const deleteTodo = useCallback((id: string) => {
    setTodos(prev => prev.filter(t => t.id !== id))
  }, [])

  const editTodo = useCallback((id: string, text: string) => {
    if (!text.trim()) return
    setTodos(prev =>
      prev.map(t => (t.id === id ? { ...t, text: text.trim() } : t))
    )
  }, [])

  const clearDone = useCallback(() => {
    setTodos(prev => prev.filter(t => !t.done))
  }, [])

  return { todos, addTodo, toggleTodo, deleteTodo, editTodo, clearDone }
}
