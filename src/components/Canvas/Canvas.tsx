import { useRef, useEffect, useCallback, useState } from 'react'
import type { MutableRefObject } from 'react'
import styles from './Canvas.module.css'
import { useDrawing } from '../../hooks/useDrawing'
import type { Point, Stroke } from '../../hooks/useDrawing'
import { ZoomPanel } from '../ZoomPanel/ZoomPanel'
import { Minimap } from '../Minimap/Minimap'

interface CanvasProps {
  bgColor: string
  drawingHook: ReturnType<typeof useDrawing>
  redrawRef: MutableRefObject<() => void>
}

export const Canvas = ({ bgColor, drawingHook, redrawRef }: CanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [isHandMode, setIsHandMode] = useState(false)
  
  const isDrawingRef = useRef(false)
  const isPanningRef = useRef(false)
  
  const panStartRef = useRef<{x: number, y: number} | null>(null)
  
  const minimapRedrawRef = useRef<() => void>(() => {})
  const cursorPosRef = useRef<{x: number, y: number} | null>(null)

  const getCtx = useCallback((): CanvasRenderingContext2D | null => {
    const canvas = canvasRef.current
    if (!canvas) return null
    return canvas.getContext('2d')
  }, [])

  const redraw = useCallback(() => {
    const canvas = canvasRef.current
    const ctx = getCtx()
    if (!canvas || !ctx) return
    
    // Reset transform to clear the whole canvas
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    
    // Apply pan and zoom
    ctx.translate(pan.x, pan.y)
    ctx.scale(zoom, zoom)
    
    // Draw strokes
    for (const stroke of drawingHook.currentStrokes.current) {
      if (stroke.points.length === 0) continue
      
      ctx.beginPath()
      ctx.moveTo(stroke.points[0].x, stroke.points[0].y)
      
      for (let i = 1; i < stroke.points.length; i++) {
        ctx.lineTo(stroke.points[i].x, stroke.points[i].y)
      }
      
      ctx.globalCompositeOperation = stroke.isEraser ? 'destination-out' : 'source-over'
      ctx.strokeStyle = stroke.isEraser ? '#000000' : stroke.color
      ctx.lineWidth = stroke.size
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.stroke()
    }
  }, [drawingHook, pan, zoom, getCtx])

  // Expose redraw to App
  useEffect(() => {
    redrawRef.current = redraw
  }, [redraw, redrawRef])

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
    redraw()
  }, [redraw])

  useEffect(() => {
    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)
    return () => window.removeEventListener('resize', resizeCanvas)
  }, [resizeCanvas])

  useEffect(() => {
    redraw()
  }, [pan, zoom, redraw, bgColor]) // Re-draw on bg color change just in case (though transparent)

  // Mouse & Pointer events
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const getPos = (e: PointerEvent): Point => {
      const rect = canvas.getBoundingClientRect()
      return { 
        x: (e.clientX - rect.left - pan.x) / zoom, 
        y: (e.clientY - rect.top - pan.y) / zoom 
      }
    }

    const onPointerDown = (e: PointerEvent) => {
      // Middle click (1) or Space+LeftClick or HandMode
      if (e.button === 1 || (e.button === 0 && e.shiftKey) || (e.button === 0 && isHandMode)) {
        isPanningRef.current = true
        panStartRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y }
        canvas.setPointerCapture(e.pointerId)
        return
      }
      
      if (e.button !== 0) return
      
      canvas.setPointerCapture(e.pointerId)
      isDrawingRef.current = true
      
      const pos = getPos(e)
      
      // Start a new stroke
      const newStroke: Stroke = {
        points: [pos],
        color: drawingHook.inkColorRef.current,
        size: drawingHook.brushSize.current,
        isEraser: drawingHook.isEraserRef.current
      }
      drawingHook.currentStrokes.current.push(newStroke)
      
      redraw()
    }

    const onPointerMove = (e: PointerEvent) => {
      const pos = getPos(e)
      cursorPosRef.current = pos
      minimapRedrawRef.current()

      if (isPanningRef.current && panStartRef.current) {
        setPan({
          x: e.clientX - panStartRef.current.x,
          y: e.clientY - panStartRef.current.y
        })
        return
      }

      if (!isDrawingRef.current) return
      
      const strokes = drawingHook.currentStrokes.current
      if (strokes.length > 0) {
        strokes[strokes.length - 1].points.push(pos)
        redraw()
      }
    }

    const onPointerUp = (e: PointerEvent) => {
      if (isPanningRef.current) {
        isPanningRef.current = false
        panStartRef.current = null
        canvas.releasePointerCapture(e.pointerId)
        return
      }

      if (!isDrawingRef.current) return
      isDrawingRef.current = false
      canvas.releasePointerCapture(e.pointerId)
      
      drawingHook.saveHistory()
    }

    canvas.addEventListener('pointerdown', onPointerDown)
    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerup', onPointerUp)
    canvas.addEventListener('pointerleave', onPointerUp)
    canvas.addEventListener('pointercancel', onPointerUp)

    return () => {
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('pointerleave', onPointerUp)
      canvas.removeEventListener('pointercancel', onPointerUp)
    }
  }, [drawingHook, pan, zoom, redraw, isHandMode])

  // Wheel event for pan and zoom
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      
      if (e.ctrlKey || e.metaKey) {
        // Zoom
        const zoomSensitivity = 0.005
        const delta = -e.deltaY * zoomSensitivity
        const newZoom = Math.max(0.1, Math.min(zoom + delta, 10))
        
        // Zoom centered on mouse
        const rect = canvas.getBoundingClientRect()
        const mouseX = e.clientX - rect.left
        const mouseY = e.clientY - rect.top
        
        // Compute new pan to keep mouse point fixed
        const newPanX = mouseX - (mouseX - pan.x) * (newZoom / zoom)
        const newPanY = mouseY - (mouseY - pan.y) * (newZoom / zoom)
        
        setZoom(newZoom)
        setPan({ x: newPanX, y: newPanY })
      } else {
        // Pan
        setPan(prev => ({
          x: prev.x - e.deltaX,
          y: prev.y - e.deltaY
        }))
      }
    }
    
    canvas.addEventListener('wheel', onWheel, { passive: false })
    return () => canvas.removeEventListener('wheel', onWheel)
  }, [pan, zoom])

  // Keyboard shortcuts overrides
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault()
        if (e.shiftKey) drawingHook.redo(redraw)
        else drawingHook.undo(redraw)
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
        e.preventDefault()
        drawingHook.redo(redraw)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [drawingHook, redraw])

  const handleZoomIn = () => {
    let newZoom = Math.min(zoom + 0.1, 10);
    if (zoom < 1) newZoom = Math.min(zoom + 0.1, 1);
    else if (zoom < 2) newZoom = Math.min(zoom + 0.25, 2);
    else newZoom = Math.min(zoom + 0.5, 10);
    
    const canvas = canvasRef.current
    if (!canvas) return
    const mouseX = canvas.width / 2
    const mouseY = canvas.height / 2
    const newPanX = mouseX - (mouseX - pan.x) * (newZoom / zoom)
    const newPanY = mouseY - (mouseY - pan.y) * (newZoom / zoom)
    
    setZoom(newZoom)
    setPan({ x: newPanX, y: newPanY })
  }

  const handleZoomOut = () => {
    let newZoom = Math.max(zoom - 0.1, 0.1);
    if (zoom <= 1) newZoom = Math.max(zoom - 0.1, 0.1);
    else if (zoom <= 2) newZoom = Math.max(zoom - 0.25, 1);
    else newZoom = Math.max(zoom - 0.5, 2);

    const canvas = canvasRef.current
    if (!canvas) return
    const mouseX = canvas.width / 2
    const mouseY = canvas.height / 2
    const newPanX = mouseX - (mouseX - pan.x) * (newZoom / zoom)
    const newPanY = mouseY - (mouseY - pan.y) * (newZoom / zoom)

    setZoom(newZoom)
    setPan({ x: newPanX, y: newPanY })
  }

  const handleResetZoom = () => {
    const newZoom = 1;
    const canvas = canvasRef.current
    if (!canvas) return
    const mouseX = canvas.width / 2
    const mouseY = canvas.height / 2
    const newPanX = mouseX - (mouseX - pan.x) * (newZoom / zoom)
    const newPanY = mouseY - (mouseY - pan.y) * (newZoom / zoom)

    setZoom(newZoom)
    setPan({ x: newPanX, y: newPanY })
  }

  return (
    <>
      <canvas
        ref={canvasRef}
        className={styles.canvas}
        style={{ 
          cursor: isPanningRef.current ? 'grabbing' : isHandMode ? 'grab' : drawingHook.isEraserRef.current ? 'cell' : 'crosshair'
        }}
      />
      <ZoomPanel
        zoom={zoom}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onResetZoom={handleResetZoom}
        isHandMode={isHandMode}
        onToggleHandMode={() => setIsHandMode(!isHandMode)}
      />
      <Minimap
        strokesRef={drawingHook.currentStrokes}
        pan={pan}
        zoom={zoom}
        minimapRedrawRef={minimapRedrawRef}
        cursorPosRef={cursorPosRef}
      />
    </>
  )
}


