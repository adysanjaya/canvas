import { useState, useRef, type KeyboardEvent } from 'react'
import styles from './TodoPanel.module.css'
import { useTodo } from '../../hooks/useTodo'

interface TodoPanelProps {
  hook: ReturnType<typeof useTodo>
  collapsed: boolean
}

export const TodoPanel = ({ hook, collapsed }: TodoPanelProps) => {
  const { todos, addTodo, toggleTodo, deleteTodo, editTodo, clearDone } = hook
  const [inputVal, setInputVal] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const handleAdd = () => {
    addTodo(inputVal)
    setInputVal('')
    inputRef.current?.focus()
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleAdd()
  }

  const doneCount = todos.filter(t => t.done).length
  const totalCount = todos.length

  return (
    <div className={`${styles.panel} ${collapsed ? styles.collapsed : ''}`}>
      <div className={styles.header}>
        <div className={styles.title}>
          <span className={styles.titleIcon}>📝</span>
          Todo List
        </div>
        {doneCount > 0 && (
          <button className={styles.clearBtn} onClick={clearDone}>
            Clear done
          </button>
        )}
      </div>

      <div className={styles.addForm}>
        <input
          ref={inputRef}
          className={styles.input}
          type="text"
          placeholder="Add a task..."
          value={inputVal}
          onChange={e => setInputVal(e.target.value)}
          onKeyDown={handleKeyDown}
          maxLength={120}
        />
        <button className={styles.addBtn} onClick={handleAdd} title="Add task">
          +
        </button>
      </div>

      <ul className={styles.list}>
        {todos.length === 0 && (
          <li className={styles.empty}>No tasks yet. Add one above!</li>
        )}
        {todos.map(todo => (
          <li key={todo.id} className={styles.item}>
            <div
              className={`${styles.checkbox} ${todo.done ? styles.checked : ''}`}
              onClick={() => toggleTodo(todo.id)}
              title={todo.done ? 'Mark undone' : 'Mark done'}
            >
              {todo.done && '✓'}
            </div>
            <div
              className={`${styles.itemText} ${todo.done ? styles.done : ''}`}
              contentEditable
              suppressContentEditableWarning
              onBlur={e => editTodo(todo.id, e.currentTarget.textContent || '')}
            >
              {todo.text}
            </div>
            <button
              className={styles.deleteBtn}
              onClick={() => deleteTodo(todo.id)}
              title="Delete task"
            >
              ×
            </button>
          </li>
        ))}
      </ul>

      {totalCount > 0 && (
        <div className={styles.count}>
          <span>{doneCount}</span> / {totalCount} done
        </div>
      )}
    </div>
  )
}
