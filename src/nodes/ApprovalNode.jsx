import { Handle, Position } from 'reactflow'
import styles from './nodes.module.css'

export default function ApprovalNode({ data, selected }) {
  return (
    <div className={`${styles.node} ${styles.approval} ${selected ? styles.selected : ''}`}>
      <Handle
        type="target"
        position={Position.Top}
        style={{ background: 'var(--node-approval)', borderColor: 'var(--bg-card)' }}
      />
      <div className={styles.typeTag} style={{ background: 'var(--accent-amber-dim)', color: 'var(--node-approval)' }}>
        APPROVAL
      </div>
      <div className={styles.label}>{data.label || 'Approval'}</div>
      {data.approverRole && (
        <div className={styles.detail}>
          <span className={styles.detailIcon}>🔑</span>
          <span>{data.approverRole}</span>
        </div>
      )}
      {data.autoApproveThreshold !== undefined && (
        <div className={styles.threshold}>
          <div
            className={styles.thresholdBar}
            style={{ width: `${data.autoApproveThreshold}%`, background: 'var(--node-approval)' }}
          />
          <span>{data.autoApproveThreshold}%</span>
        </div>
      )}
      <Handle
        type="source"
        position={Position.Bottom}
        style={{ background: 'var(--node-approval)', borderColor: 'var(--bg-card)' }}
      />
    </div>
  )
}
