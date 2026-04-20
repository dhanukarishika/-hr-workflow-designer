import { Handle, Position } from 'reactflow'
import styles from './nodes.module.css'

export default function TaskNode({ data, selected }) {
  return (
    <div className={`${styles.node} ${styles.task} ${selected ? styles.selected : ''}`}>
      <Handle
        type="target"
        position={Position.Top}
        style={{ background: 'var(--node-task)', borderColor: 'var(--bg-card)' }}
      />
      <div className={styles.typeTag} style={{ background: 'var(--accent-blue-dim)', color: 'var(--node-task)' }}>
        TASK
      </div>
      <div className={styles.label}>{data.label || 'Task'}</div>
      {data.assignee && (
        <div className={styles.detail}>
          <span className={styles.detailIcon}>👤</span>
          <span>{data.assignee}</span>
        </div>
      )}
      {data.dueDate && (
        <div className={styles.detail}>
          <span className={styles.detailIcon}>📅</span>
          <span>{data.dueDate}</span>
        </div>
      )}
      <Handle
        type="source"
        position={Position.Bottom}
        style={{ background: 'var(--node-task)', borderColor: 'var(--bg-card)' }}
      />
    </div>
  )
}
