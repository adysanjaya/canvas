import { useEffect, useRef } from 'react'
import type { MutableRefObject } from 'react'
import styles from './Minimap.module.css'
import type { Stroke } from '../../hooks/useDrawing'

interface MinimapProps {
  strokesRef: MutableRefObject<Stroke[]>
  pan: { x: number; y: number }
  zoom: number
  minimapRedrawRef: MutableRefObject<() => void>
  cursorPosRef: MutableRefObject<{ x: number; y: number } | null>
}

export const Minimap = ({ strokesRef, pan, zoom, minimapRedrawRef, cursorPosRef }: MinimapProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const drawMinimap = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const { width, height } = canvas
    const strokes = strokesRef.current

    // 1. Calculate bounding box of all strokes + viewport
    let minX = 0
    let minY = 0
    let maxX = window.innerWidth
    let maxY = window.innerHeight

    strokes.forEach(stroke => {
      stroke.points.forEach(p => {
        if (p.x < minX) minX = p.x
        if (p.x > maxX) maxX = p.x
        if (p.y < minY) minY = p.y
        if (p.y > maxY) maxY = p.y
      })
    })

    const viewMinX = -pan.x / zoom
    const viewMinY = -pan.y / zoom
    const viewMaxX = (window.innerWidth - pan.x) / zoom
    const viewMaxY = (window.innerHeight - pan.y) / zoom

    minX = Math.min(minX, viewMinX)
    minY = Math.min(minY, viewMinY)
    maxX = Math.max(maxX, viewMaxX)
    maxY = Math.max(maxY, viewMaxY)

    const padding = Math.max((maxX - minX) * 0.1, 50)
    minX -= padding
    minY -= padding
    maxX += padding
    maxY += padding

    const mapWidth = maxX - minX
    const mapHeight = maxY - minY
    
    // Scale factor to fit the bounding box into the minimap canvas
    const scale = Math.min(width / mapWidth, height / mapHeight)

    ctx.clearRect(0, 0, width, height)

    ctx.save()
    const tx = (width - mapWidth * scale) / 2
    const ty = (height - mapHeight * scale) / 2

    ctx.translate(tx, ty)
    ctx.scale(scale, scale)
    ctx.translate(-minX, -minY)

    // Draw strokes
    for (const stroke of strokes) {
      if (stroke.points.length === 0) continue
      ctx.beginPath()
      ctx.moveTo(stroke.points[0].x, stroke.points[0].y)
      for (let i = 1; i < stroke.points.length; i++) {
        ctx.lineTo(stroke.points[i].x, stroke.points[i].y)
      }
      ctx.globalCompositeOperation = stroke.isEraser ? 'destination-out' : 'source-over'
      ctx.strokeStyle = stroke.isEraser ? '#000000' : stroke.color
      const lineWidth = Math.max(stroke.size, 2 / scale)
      ctx.lineWidth = lineWidth
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.stroke()
    }
    ctx.globalCompositeOperation = 'source-over'

    // Draw Viewport Rect
    ctx.strokeStyle = '#7c6af7'
    ctx.lineWidth = 3 / scale
    ctx.strokeRect(viewMinX, viewMinY, viewMaxX - viewMinX, viewMaxY - viewMinY)
    
    ctx.fillStyle = 'rgba(124, 106, 247, 0.1)'
    ctx.fillRect(viewMinX, viewMinY, viewMaxX - viewMinX, viewMaxY - viewMinY)

    // Draw Cursor Position Option
    const cursorPos = cursorPosRef.current
    if (cursorPos) {
      ctx.beginPath()
      ctx.arc(cursorPos.x, cursorPos.y, 6 / scale, 0, Math.PI * 2)
      ctx.fillStyle = '#ff3366'
      ctx.fill()
    }

    ctx.restore()
  }

  useEffect(() => {
    minimapRedrawRef.current = drawMinimap
  }, [drawMinimap, minimapRedrawRef])

  useEffect(() => {
    drawMinimap()
  }, [strokesRef, pan, zoom])

  return (
    <div className={styles.wrapper}>
      <canvas
        ref={canvasRef}
        width={200}
        height={150}
        className={styles.minimapCanvas}
      />
    </div>
  )
}
