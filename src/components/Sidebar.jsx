import styles from './Sidebar.module.css'

const NODE_TYPES = [
  {
    type: 'startNode',
    label: 'Start Node',
    description: 'Entry point of the workflow',
    color: 'var(--node-start)',
    icon: '▶',
  },
  {
    type: 'taskNode',
    label: 'Task Node',
    description: 'Assign a task to a person',
    color: 'var(--node-task)',
    icon: '📋',
  },
  {
    type: 'approvalNode',
    label: 'Approval Node',
    description: 'Gate requiring approval',
    color: 'var(--node-approval)',
    icon: '✅',
  },
  {
    type: 'automatedNode',
    label: 'Automated Step',
    description: 'Run an automated action',
    color: 'var(--node-auto)',
    icon: '⚡',
  },
  {
    type: 'endNode',
    label: 'End Node',
    description: 'Terminate the workflow',
    color: 'var(--node-end)',
    icon: '🏁',
  },
]

export default function Sidebar({ onAddNode }) {
  // Enable drag from sidebar
  const onDragStart = (e, nodeType) => {
    e.dataTransfer.setData('application/reactflow', nodeType)
    e.dataTransfer.effectAllowed = 'move'
  }

  return (
    <aside className={styles.sidebar}>
      {/* Branding */}
      <div className={styles.brand}>
        <div className={styles.brandIcon}>HR</div>
        <div>
          <div className={styles.brandName}>Workflow Designer</div>
          <div className={styles.brandSub}>HR Process Builder</div>
        </div>
      </div>

      {/* Node palette */}
      <div className={styles.section}>
        <div className={styles.sectionLabel}>Drag to canvas</div>
        <div className={styles.nodeList}>
          {NODE_TYPES.map(n => (
            <div
              key={n.type}
              className={styles.nodeItem}
              draggable
              onDragStart={e => onDragStart(e, n.type)}
              onClick={() => onAddNode(n.type)}
              title={n.description}
            >
              <div className={styles.nodeItemIcon} style={{ background: `${n.color}22`, color: n.color }}>
                {n.icon}
              </div>
              <div className={styles.nodeItemText}>
                <div className={styles.nodeItemLabel}>{n.label}</div>
                <div className={styles.nodeItemDesc}>{n.description}</div>
              </div>
              <div className={styles.nodeItemDrag} style={{ color: n.color }}>⋮⋮</div>
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className={styles.section}>
        <div className={styles.sectionLabel}>Quick tips</div>
        <div className={styles.tipList}>
          <div className={styles.tip}>Click a node to configure it</div>
          <div className={styles.tip}>Drag from node handles to connect</div>
          <div className={styles.tip}>Click node → Delete to remove</div>
          <div className={styles.tip}>Start node must come first</div>
        </div>
      </div>
    </aside>
  )
}
