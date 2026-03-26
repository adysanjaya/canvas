import { QuestionMarkCircleIcon } from '@heroicons/react/24/outline'
import styles from './ShortcutPanel.module.css'

interface ShortcutPanelProps {
  visible: boolean
}

const Key = ({ children }: { children: string }) => (
  <span className={styles.key}>{children}</span>
)

const Plus = () => <span className={styles.plus}>+</span>

const Row = ({ label, keys }: { label: string; keys: React.ReactNode }) => (
  <div className={styles.row}>
    <span className={styles.label}>{label}</span>
    <div className={styles.keys}>{keys}</div>
  </div>
)

export const ShortcutPanel = ({ visible }: ShortcutPanelProps) => {
  return (
    <div className={`${styles.panel} ${visible ? '' : styles.hidden}`}>
      <div className={styles.header}>
        <QuestionMarkCircleIcon width={16} height={16} className={styles.icon} />
        <span className={styles.title}>Keyboard Shortcuts</span>
      </div>
      <div className={styles.body}>
        {/* Tools */}
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Tools</div>
          <Row label="Pen tool" keys={<Key>P</Key>} />
          <Row label="Eraser tool" keys={<Key>E</Key>} />
        </div>

        <div className={styles.divider} />

        {/* Actions */}
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Actions</div>
          <Row label="Undo" keys={<><Key>Ctrl</Key><Plus /><Key>Z</Key></>} />
          <Row label="Redo" keys={<><Key>Ctrl</Key><Plus /><Key>Y</Key></>} />
          <Row label="Save" keys={<><Key>Ctrl</Key><Plus /><Key>S</Key></>} />
          <Row label="Clear canvas" keys={<><Key>Ctrl</Key><Plus /><Key>D</Key></>} />
        </div>

        <div className={styles.divider} />

        {/* Panels */}
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Panels</div>
          <Row label="Toggle todo list" keys={<Key>T</Key>} />
          <Row label="Toggle shortcuts" keys={<Key>?</Key>} />
        </div>

        <div className={styles.divider} />

        {/* Canvas */}
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Canvas</div>
          <Row
            label="Clear canvas"
            keys={<><Key>Ctrl</Key><Plus /><Key>D</Key></>}
          />
        </div>
      </div>
    </div>
  )
}
