import { useCallback, useRef, useState } from 'react'

export interface Point {
  x: number
  y: number
}

export interface Stroke {
  points: Point[]
  color: string
  size: number
  isEraser: boolean
}

export const useDrawing = () => {
  const inkColor = useRef('#1a1a2e')
  const brushSize = useRef(4)
  const isEraser = useRef(false)
  
  // To trigger re-renders when history changes (for undo/redo buttons if needed)
  const [, setTick] = useState(0)

  const currentStrokes = useRef<Stroke[]>([])
  const historyRef = useRef<Stroke[][]>([[]])
  const historyIndexRef = useRef(0)

  const setInkColor = useCallback((color: string) => {
    inkColor.current = color
  }, [])

  const setBrushSize = useCallback((size: number) => {
    brushSize.current = size
  }, [])

  const setEraserMode = useCallback((eraser: boolean) => {
    isEraser.current = eraser
  }, [])

  const saveHistory = useCallback(() => {
    historyRef.current = historyRef.current.slice(0, historyIndexRef.current + 1)
    historyRef.current.push([...currentStrokes.current])
    if (historyRef.current.length > 50) {
      historyRef.current.shift()
    } else {
      historyIndexRef.current++
    }
  }, [])

  const undo = useCallback((redraw: () => void) => {
    if (historyIndexRef.current <= 0) return
    historyIndexRef.current--
    currentStrokes.current = [...historyRef.current[historyIndexRef.current]]
    redraw()
    setTick(t => t + 1)
  }, [])

  const redo = useCallback((redraw: () => void) => {
    if (historyIndexRef.current >= historyRef.current.length - 1) return
    historyIndexRef.current++
    currentStrokes.current = [...historyRef.current[historyIndexRef.current]]
    redraw()
    setTick(t => t + 1)
  }, [])

  const clearCanvas = useCallback((redraw: () => void) => {
    currentStrokes.current = []
    saveHistory()
    redraw()
    setTick(t => t + 1)
  }, [saveHistory])

  const loadStrokes = useCallback((strokes: Stroke[], redraw: () => void) => {
    currentStrokes.current = strokes
    historyRef.current = [[...strokes]]
    historyIndexRef.current = 0
    redraw()
    setTick(t => t + 1)
  }, [])

  return {
    inkColor,
    brushSize,
    isEraser,
    currentStrokes,
    saveHistory,
    loadStrokes,
    undo,
    redo,
    clearCanvas,
    setInkColor,
    setBrushSize,
    setEraserMode,
    inkColorRef: inkColor,
    isEraserRef: isEraser,
  }
}

