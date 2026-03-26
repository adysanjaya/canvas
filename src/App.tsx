import { useState, useCallback, useRef, useEffect } from 'react'
import styles from './App.module.css'
import { Canvas } from './components/Canvas/Canvas'
import { Toolbar } from './components/Toolbar/Toolbar'
import { TodoPanel } from './components/TodoPanel/TodoPanel'
import { ShortcutPanel } from './components/ShortcutPanel/ShortcutPanel'
import { useDrawing } from './hooks/useDrawing'
import { useTodo } from './hooks/useTodo'

function App() {
  const [bgColor, setBgColor] = useState('#ffffff')
  const [todoVisible, setTodoVisible] = useState(false)
  const [shortcutVisible, setShortcutVisible] = useState(true) // Default to true
  const drawingHook = useDrawing()
  const todoHook = useTodo()
  const redrawRef = useRef<() => void>(() => {})

  const handleUndo = useCallback(() => {
    drawingHook.undo(redrawRef.current)
  }, [drawingHook])

  const handleRedo = useCallback(() => {
    drawingHook.redo(redrawRef.current)
  }, [drawingHook])

  const handleClear = useCallback(() => {
    drawingHook.clearCanvas(redrawRef.current)
  }, [drawingHook])

  const handleSaveData = useCallback(() => {
    try {
      const data = {
        bgColor,
        strokes: drawingHook.currentStrokes.current,
      }
      localStorage.setItem('canvas_data', JSON.stringify(data))
      alert('Data saved to local browser storage successfully!')
    } catch (e) {
      console.error(e)
      alert('Failed to save data. The drawing might be too large.')
    }
  }, [bgColor, drawingHook])

  const handleLoadData = useCallback(() => {
    try {
      const json = localStorage.getItem('canvas_data')
      if (json) {
        const data = JSON.parse(json)
        if (data.bgColor) setBgColor(data.bgColor)
        if (data.strokes && Array.isArray(data.strokes)) {
          drawingHook.loadStrokes(data.strokes, redrawRef.current)
        }
        alert('Data restored from local browser storage.')
      } else {
        alert('No saved data found.')
      }
    } catch (e) {
      console.error(e)
      alert('Failed to load data from storage.')
    }
  }, [drawingHook])

  // Optional: Auto-load on initial mount
  useEffect(() => {
    try {
      const json = localStorage.getItem('canvas_data')
      if (json) {
        const data = JSON.parse(json)
        if (data.bgColor) setBgColor(data.bgColor)
        if (data.strokes && Array.isArray(data.strokes)) {
          // Can't invoke redrawRef here since canvas may not be mounted/ready.
          // The canvas effect redraws on its own mount though.
          drawingHook.loadStrokes(data.strokes, () => {}) 
        }
      }
    } catch (e) {
      console.error('Failed to auto-load', e)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Global keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement).contentEditable === 'true'

      if (!isTyping) {
        if (e.key === 'p' || e.key === 'P') {
          drawingHook.setEraserMode(false)
        }
        if (e.key === 'e' || e.key === 'E') {
          drawingHook.setEraserMode(true)
        }
        if (e.key === 't' || e.key === 'T') {
          setTodoVisible(v => !v)
        }
        if (e.key === '?') {
          setShortcutVisible(v => !v)
        }
      }

      if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
        e.preventDefault()
        if (confirm('Clear the entire canvas?')) handleClear()
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault()
        handleSaveData()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [drawingHook, handleClear, handleSaveData])

  return (
    <div className={styles.app} style={{ backgroundColor: bgColor }}>
      <Canvas
        drawingHook={drawingHook}
        redrawRef={redrawRef}
        bgColor={bgColor} // Need to pass bgColor so Canvas knows the current page color for eraser
      />
      <Toolbar
        drawingHook={drawingHook}
        bgColor={bgColor}
        onBgColorChange={setBgColor}
        todoVisible={todoVisible}
        onToggleTodo={() => setTodoVisible(v => !v)}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onClear={handleClear}
        shortcutVisible={shortcutVisible}
        onToggleShortcut={() => setShortcutVisible(v => !v)}
        onSave={handleSaveData}
        onLoad={handleLoadData}
      />
      <TodoPanel hook={todoHook} collapsed={!todoVisible} />
      <ShortcutPanel visible={shortcutVisible} />
    </div>
  )
}

export default App

