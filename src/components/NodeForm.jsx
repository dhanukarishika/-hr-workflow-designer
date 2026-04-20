import { useEffect, useState, useCallback } from 'react'
import { getAutomations } from '../api/mockApi'
import styles from './NodeForm.module.css'

// ─── Field Primitives ─────────────────────────────────────────────────────────

function Field({ label, children, required }) {
  return (
    <div className={styles.field}>
      <label className={styles.fieldLabel}>
        {label}
        {required && <span className={styles.required}>*</span>}
      </label>
      {children}
    </div>
  )
}

function TextInput({ value, onChange, placeholder, type = 'text' }) {
  return (
    <input
      className={styles.input}
      type={type}
      value={value || ''}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
    />
  )
}

function Toggle({ value, onChange, label }) {
  return (
    <button
      className={`${styles.toggle} ${value ? styles.toggleOn : ''}`}
      onClick={() => onChange(!value)}
      type="button"
    >
      <div className={styles.toggleThumb} />
      <span>{label}</span>
    </button>
  )
}

// ─── Key-Value Editor ─────────────────────────────────────────────────────────

function KVEditor({ pairs, onChange, addLabel = '+ Add pair' }) {
  const addPair = () => onChange([...pairs, { key: '', value: '' }])
  const removePair = i => onChange(pairs.filter((_, idx) => idx !== i))
  const updatePair = (i, field, val) => {
    const updated = pairs.map((p, idx) => (idx === i ? { ...p, [field]: val } : p))
    onChange(updated)
  }

  return (
    <div className={styles.kvEditor}>
      {pairs.map((pair, i) => (
        <div key={i} className={styles.kvRow}>
          <input
            className={styles.kvInput}
            value={pair.key}
            onChange={e => updatePair(i, 'key', e.target.value)}
            placeholder="key"
          />
          <span className={styles.kvSep}>=</span>
          <input
            className={styles.kvInput}
            value={pair.value}
            onChange={e => updatePair(i, 'value', e.target.value)}
            placeholder="value"
          />
          <button className={styles.kvRemove} onClick={() => removePair(i)}>×</button>
        </div>
      ))}
      <button className={styles.addBtn} onClick={addPair}>{addLabel}</button>
    </div>
  )
}

// ─── Form: Start Node ─────────────────────────────────────────────────────────

function StartForm({ data, onChange }) {
  return (
    <>
      <Field label="Title">
        <TextInput value={data.title} onChange={v => onChange({ title: v })} placeholder="Workflow start name" />
      </Field>
      <Field label="Metadata">
        <KVEditor
          pairs={data.metadata || []}
          onChange={v => onChange({ metadata: v })}
          addLabel="+ Add metadata"
        />
      </Field>
    </>
  )
}

// ─── Form: Task Node ──────────────────────────────────────────────────────────

function TaskForm({ data, onChange }) {
  return (
    <>
      <Field label="Title" required>
        <TextInput value={data.title} onChange={v => onChange({ title: v })} placeholder="Task name (required)" />
      </Field>
      <Field label="Description">
        <textarea
          className={styles.textarea}
          value={data.description || ''}
          onChange={e => onChange({ description: e.target.value })}
          placeholder="Describe this task..."
          rows={3}
        />
      </Field>
      <Field label="Assignee">
        <TextInput value={data.assignee} onChange={v => onChange({ assignee: v })} placeholder="e.g. HR Coordinator" />
      </Field>
      <Field label="Due Date">
        <TextInput value={data.dueDate} onChange={v => onChange({ dueDate: v })} type="date" />
      </Field>
      <Field label="Custom Fields">
        <KVEditor
          pairs={data.customFields || []}
          onChange={v => onChange({ customFields: v })}
          addLabel="+ Add field"
        />
      </Field>
    </>
  )
}

// ─── Form: Approval Node ──────────────────────────────────────────────────────

function ApprovalForm({ data, onChange }) {
  return (
    <>
      <Field label="Title">
        <TextInput value={data.title} onChange={v => onChange({ title: v })} placeholder="Approval gate name" />
      </Field>
      <Field label="Approver Role">
        <TextInput value={data.approverRole} onChange={v => onChange({ approverRole: v })} placeholder="e.g. Department Manager" />
      </Field>
      <Field label={`Auto-Approve Threshold: ${data.autoApproveThreshold ?? 80}%`}>
        <input
          className={styles.range}
          type="range"
          min={0}
          max={100}
          value={data.autoApproveThreshold ?? 80}
          onChange={e => onChange({ autoApproveThreshold: Number(e.target.value) })}
        />
        <div className={styles.rangeLabels}>
          <span>0%</span><span>50%</span><span>100%</span>
        </div>
      </Field>
    </>
  )
}

// ─── Form: Automated Node ─────────────────────────────────────────────────────

function AutomatedForm({ data, onChange }) {
  const [automations, setAutomations] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAutomations().then(res => {
      setAutomations(res)
      setLoading(false)
    })
  }, [])

  const selected = automations.find(a => a.id === data.selectedAction)

  const handleActionChange = useCallback(
    actionId => {
      const action = automations.find(a => a.id === actionId)
      const defaultParams = {}
      action?.params.forEach(p => { defaultParams[p] = '' })
      onChange({ selectedAction: actionId, actionParams: defaultParams })
    },
    [automations, onChange]
  )

  return (
    <>
      <Field label="Title">
        <TextInput value={data.title} onChange={v => onChange({ title: v })} placeholder="Step name" />
      </Field>
      <Field label="Action">
        {loading ? (
          <div className={styles.loading}>Loading actions...</div>
        ) : (
          <select
            className={styles.select}
            value={data.selectedAction || ''}
            onChange={e => handleActionChange(e.target.value)}
          >
            <option value="">— Select an action —</option>
            {automations.map(a => (
              <option key={a.id} value={a.id}>{a.label}</option>
            ))}
          </select>
        )}
      </Field>

      {selected?.params?.length > 0 && (
        <Field label="Action Parameters">
          <div className={styles.actionParams}>
            {selected.params.map(param => (
              <div key={param} className={styles.paramRow}>
                <span className={styles.paramLabel}>{param}</span>
                <input
                  className={styles.paramInput}
                  value={data.actionParams?.[param] || ''}
                  onChange={e =>
                    onChange({
                      actionParams: { ...data.actionParams, [param]: e.target.value },
                    })
                  }
                  placeholder={`Enter ${param}`}
                />
              </div>
            ))}
          </div>
        </Field>
      )}
    </>
  )
}

// ─── Form: End Node ───────────────────────────────────────────────────────────

function EndForm({ data, onChange }) {
  return (
    <>
      <Field label="End Message">
        <TextInput
          value={data.endMessage}
          onChange={v => onChange({ endMessage: v })}
          placeholder="e.g. Onboarding complete"
        />
      </Field>
      <Field label="Summary">
        <Toggle
          value={data.summaryFlag}
          onChange={v => onChange({ summaryFlag: v })}
          label={data.summaryFlag ? 'Summary enabled' : 'Summary disabled'}
        />
      </Field>
    </>
  )
}

// ─── Form Map ─────────────────────────────────────────────────────────────────

const FORMS = {
  startNode: StartForm,
  taskNode: TaskForm,
  approvalNode: ApprovalForm,
  automatedNode: AutomatedForm,
  endNode: EndForm,
}

const NODE_COLORS = {
  startNode: 'var(--node-start)',
  taskNode: 'var(--node-task)',
  approvalNode: 'var(--node-approval)',
  automatedNode: 'var(--node-auto)',
  endNode: 'var(--node-end)',
}

const NODE_LABELS = {
  startNode: 'Start Node',
  taskNode: 'Task Node',
  approvalNode: 'Approval Node',
  automatedNode: 'Automated Node',
  endNode: 'End Node',
}

// ─── Main NodeForm Component ──────────────────────────────────────────────────

export default function NodeForm({ node, onUpdate, onDelete }) {
  if (!node) return null

  const FormComponent = FORMS[node.type]
  if (!FormComponent) return null

  const color = NODE_COLORS[node.type] || 'var(--accent-blue)'

  return (
    <div className={styles.panel}>
      {/* Header */}
      <div className={styles.header} style={{ borderLeftColor: color }}>
        <div>
          <div className={styles.nodeType} style={{ color }}>{NODE_LABELS[node.type]}</div>
          <div className={styles.nodeId}>{node.id}</div>
        </div>
        <button
          className={styles.deleteBtn}
          onClick={() => onDelete(node.id)}
          title="Delete node"
        >
          🗑
        </button>
      </div>

      {/* Form */}
      <div className={styles.formBody}>
        <FormComponent
          data={node.data}
          onChange={patch => onUpdate(node.id, patch)}
        />
      </div>
    </div>
  )
}
