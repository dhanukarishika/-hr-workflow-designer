import { Handle, Position } from 'reactflow'
import styles from './nodes.module.css'

export default function AutomatedNode({ data, selected }) {
  return (
    <div className={`${styles.node} ${styles.automated} ${selected ? styles.selected : ''}`}>
      <Handle
        type="target"
        position={Position.Top}
        style={{ background: 'var(--node-auto)', borderColor: 'var(--bg-card)' }}
      />
      <div className={styles.typeTag} style={{ background: 'var(--accent-purple-dim)', color: 'var(--node-auto)' }}>
        AUTO
      </div>
      <div className={styles.label}>{data.label || 'Automated'}</div>
      {data.selectedAction && (
        <div className={styles.detail}>
          <span className={styles.detailIcon}>⚡</span>
          <span>{data.selectedAction}</span>
        </div>
      )}
      {data.actionParams && Object.keys(data.actionParams).length > 0 && (
        <div className={styles.meta}>
          {Object.keys(data.actionParams).slice(0, 2).map(k => (
            <span key={k} className={styles.badge}>{k}</span>
          ))}
        </div>
      )}
      <Handle
        type="source"
        position={Position.Bottom}
        style={{ background: 'var(--node-auto)', borderColor: 'var(--bg-card)' }}
      />
    </div>
  )
}
