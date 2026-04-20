import { Handle, Position } from 'reactflow'
import styles from './nodes.module.css'

export default function StartNode({ data, selected }) {
  return (
    <div className={`${styles.node} ${styles.start} ${selected ? styles.selected : ''}`}>
      <div className={styles.typeTag} style={{ background: 'var(--node-start)', color: '#0a2a1e' }}>
        START
      </div>
      <div className={styles.label}>{data.label || 'Start'}</div>
      {data.metadata?.length > 0 && (
        <div className={styles.meta}>
          {data.metadata.slice(0, 2).map((m, i) => (
            <span key={i} className={styles.badge}>{m.key}</span>
          ))}
        </div>
      )}
      <Handle
        type="source"
        position={Position.Bottom}
        style={{ background: 'var(--node-start)', borderColor: 'var(--bg-card)' }}
      />
    </div>
  )
}
