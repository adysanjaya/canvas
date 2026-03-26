import { useState, useCallback } from 'react'
import {
  PencilIcon,
  SwatchIcon,
  ArrowUturnLeftIcon,
  ArrowUturnRightIcon,
  TrashIcon,
  ClipboardDocumentListIcon,
  XMarkIcon,
  QuestionMarkCircleIcon,
  ArrowDownTrayIcon,
  FolderOpenIcon,
} from '@heroicons/react/24/outline'
import styles from './Toolbar.module.css'
import { useDrawing } from '../../hooks/useDrawing'


interface ToolbarProps {
  drawingHook: ReturnType<typeof useDrawing>
  bgColor: string
  onBgColorChange: (c: string) => void
  todoVisible: boolean
  onToggleTodo: () => void
  onUndo: () => void
  onRedo: () => void
  onClear: () => void
  shortcutVisible: boolean
  onToggleShortcut: () => void
  onSave: () => void
  onLoad: () => void
}

export const Toolbar = ({
  drawingHook,
  bgColor,
  onBgColorChange,
  todoVisible,
  onToggleTodo,
  onUndo,
  onRedo,
  onClear,
  shortcutVisible,
  onToggleShortcut,
  onSave,
  onLoad,
}: ToolbarProps) => {
  const {
    setInkColor,
    setBrushSize,
    setEraserMode,
    inkColorRef,
  } = drawingHook

  const [activeTool, setActiveTool] = useState<'pen' | 'eraser'>('pen')
  const [inkColor, setLocalInkColor] = useState(inkColorRef.current)
  const [brushSize, setLocalBrushSize] = useState(4)

  const handleInkChange = useCallback((color: string) => {
    setLocalInkColor(color)
    setInkColor(color)
  }, [setInkColor])

  const handleSizeChange = useCallback((size: number) => {
    setLocalBrushSize(size)
    setBrushSize(size)
  }, [setBrushSize])

  const selectPen = useCallback(() => {
    setActiveTool('pen')
    setEraserMode(false)
  }, [setEraserMode])

  const selectEraser = useCallback(() => {
    setActiveTool('eraser')
    setEraserMode(true)
  }, [setEraserMode])

  return (
    <div className={styles.toolbar}>
      {/* Pen */}
      <button
        className={`${styles.toolBtn} ${activeTool === 'pen' ? styles.active : ''}`}
        onClick={selectPen}
      >
        <PencilIcon width={18} height={18} />
        <span className={styles.tooltip}>Pen</span>
      </button>

      {/* Eraser */}
      <button
        className={`${styles.toolBtn} ${activeTool === 'eraser' ? styles.active : ''}`}
        onClick={selectEraser}
      >
        <XMarkIcon width={18} height={18} />
        <span className={styles.tooltip}>Eraser</span>
      </button>

      <div className={styles.divider} />

      {/* Ink Color */}
      <div className={styles.colorPickerWrapper}>
        <div className={styles.colorPreview}>
          <PencilIcon width={12} height={12} style={{ color: 'var(--text-secondary)' }} />
          <div className={styles.colorSwatch} style={{ background: inkColor }} />
        </div>
        <input
          className={styles.colorInput}
          type="color"
          value={inkColor}
          onChange={e => handleInkChange(e.target.value)}
        />
        <span className={styles.tooltip}>Ink color</span>
      </div>

      {/* Page Color Presets */}
      <div className={styles.bgPresets}>
        {['#ffffff', '#f8f9fa', '#1a1a2e'].map(preset => (
          <button
            key={preset}
            className={`${styles.presetBtn} ${bgColor === preset ? styles.activePreset : ''}`}
            style={{ backgroundColor: preset }}
            onClick={() => onBgColorChange(preset)}
            title={`Set background to ${preset}`}
          />
        ))}
      </div>
      
      {/* Custom Page Color */}
      <div className={styles.colorPickerWrapper}>
        <div className={styles.colorPreview}>
          <SwatchIcon width={12} height={12} style={{ color: 'var(--text-secondary)' }} />
          <div
            className={styles.colorSwatch}
            style={{ background: bgColor, boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,0.25)' }}
          />
        </div>
        <input
          className={styles.colorInput}
          type="color"
          value={bgColor}
          onChange={e => onBgColorChange(e.target.value)}
        />
        <span className={styles.tooltip}>Custom page color</span>
      </div>

      <div className={styles.divider} />

      {/* Brush Size */}
      <div className={styles.sizeWrapper}>
        <input
          type="range"
          min={1}
          max={40}
          step={1}
          value={brushSize}
          onChange={e => handleSizeChange(Number(e.target.value))}
          className={styles.rangeInput}
        />
        <span className={styles.sizeLabel}>{brushSize}px</span>
      </div>

      <div className={styles.divider} />

      {/* Undo */}
      <button className={styles.toolBtn} onClick={onUndo}>
        <ArrowUturnLeftIcon width={18} height={18} />
        <span className={styles.tooltip}>Undo (Ctrl+Z)</span>
      </button>

      {/* Redo */}
      <button className={styles.toolBtn} onClick={onRedo}>
        <ArrowUturnRightIcon width={18} height={18} />
        <span className={styles.tooltip}>Redo (Ctrl+Y)</span>
      </button>

      <div className={styles.divider} />

      {/* Save */}
      <button className={styles.toolBtn} onClick={onSave}>
        <ArrowDownTrayIcon width={18} height={18} />
        <span className={styles.tooltip}>Save Local</span>
      </button>

      {/* Load */}
      <button className={styles.toolBtn} onClick={onLoad}>
        <FolderOpenIcon width={18} height={18} />
        <span className={styles.tooltip}>Load Local</span>
      </button>

      <div className={styles.divider} />

      {/* Clear */}
      <button
        className={`${styles.toolBtn} ${styles.danger}`}
        onClick={() => { if (confirm('Clear the entire canvas?')) onClear() }}
      >
        <TrashIcon width={18} height={18} />
        <span className={styles.tooltip}>Clear all</span>
      </button>

      {/* Todo toggle */}
      <button
        className={`${styles.toolBtn} ${todoVisible ? styles.active : ''}`}
        onClick={onToggleTodo}
      >
        <ClipboardDocumentListIcon width={18} height={18} />
        <span className={styles.tooltip}>Todo list</span>
      </button>

      {/* Shortcut help */}
      <button
        className={`${styles.toolBtn} ${shortcutVisible ? styles.active : ''}`}
        onClick={onToggleShortcut}
      >
        <QuestionMarkCircleIcon width={18} height={18} />
        <span className={styles.tooltip}>Shortcuts</span>
      </button>
    </div>
  )
}

