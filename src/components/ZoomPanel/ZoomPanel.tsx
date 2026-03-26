import { HandRaisedIcon, MagnifyingGlassMinusIcon, MagnifyingGlassPlusIcon } from '@heroicons/react/24/outline'
import styles from './ZoomPanel.module.css'

interface ZoomPanelProps {
  zoom: number
  onZoomIn: () => void
  onZoomOut: () => void
  onResetZoom: () => void
  isHandMode: boolean
  onToggleHandMode: () => void
}

export const ZoomPanel = ({
  zoom,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  isHandMode,
  onToggleHandMode
}: ZoomPanelProps) => {
  return (
    <div className={styles.zoomPanel}>
      <button 
        className={`${styles.iconBtn} ${isHandMode ? styles.active : ''}`}
        onClick={onToggleHandMode}
        title="Hand Tool (Pan)"
      >
        <HandRaisedIcon width={18} height={18} />
      </button>

      <div className={styles.divider} />

      <button className={styles.iconBtn} onClick={onZoomOut} title="Zoom Out">
        <MagnifyingGlassMinusIcon width={18} height={18} />
      </button>

      <button className={styles.zoomText} onClick={onResetZoom} title="Reset Zoom">
        {Math.round(zoom * 100)}%
      </button>

      <button className={styles.iconBtn} onClick={onZoomIn} title="Zoom In">
        <MagnifyingGlassPlusIcon width={18} height={18} />
      </button>
    </div>
  )
}
