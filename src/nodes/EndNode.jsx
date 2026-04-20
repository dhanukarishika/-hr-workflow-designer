import { Handle, Position } from 'reactflow'
import styles from './nodes.module.css'

export default function EndNode({ data, selected }) {
  return (
    <div className={`${styles.node} ${styles.end} ${selected ? styles.selected : ''}`}>
      <Handle
        type="target"
        position={Position.Top}
        style={{ background: 'var(--node-end)', borderColor: 'var(--bg-card)' }}
      />
      <div className={styles.typeTag} style={{ background: 'var(--accent-red-dim)', color: 'var(--node-end)' }}>
        END
      </div>
      <div className={styles.label}>{data.endMessage || 'End'}</div>
      {data.summaryFlag && (
        <div className={styles.detail}>
          <span className={styles.detailIcon}>📊</span>
          <span>Summary enabled</span>
        </div>
      )}
    </div>
  )
}
