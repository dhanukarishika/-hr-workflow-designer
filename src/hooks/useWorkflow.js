import { useCallback, useState } from 'react'
import { useNodesState, useEdgesState, addEdge } from 'reactflow'
import { v4 as uuidv4 } from 'uuid'
import { simulateWorkflow } from '../api/mockApi'

// ─── Initial Canvas State ─────────────────────────────────────────────────────
const INITIAL_NODES = [
  {
    id: 'start-1',
    type: 'startNode',
    position: { x: 240, y: 60 },
    data: {
      label: 'Start',
      title: 'Onboarding Start',
      metadata: [{ key: 'trigger', value: 'new_hire_event' }],
    },
  },
  {
    id: 'task-1',
    type: 'taskNode',
    position: { x: 220, y: 200 },
    data: {
      label: 'Collect Documents',
      title: 'Collect Documents',
      description: 'Gather all required onboarding documents from the new hire.',
      assignee: 'HR Coordinator',
      dueDate: '2025-02-15',
      customFields: [{ key: 'priority', value: 'high' }],
    },
  },
  {
    id: 'approval-1',
    type: 'approvalNode',
    position: { x: 220, y: 360 },
    data: {
      label: 'Manager Approval',
      title: 'Manager Approval',
      approverRole: 'Department Manager',
      autoApproveThreshold: 90,
    },
  },
  {
    id: 'auto-1',
    type: 'automatedNode',
    position: { x: 220, y: 520 },
    data: {
      label: 'Send Welcome Email',
      title: 'Send Welcome Email',
      selectedAction: 'send_email',
      actionParams: { to: 'new_hire@company.com', subject: 'Welcome aboard!' },
    },
  },
  {
    id: 'end-1',
    type: 'endNode',
    position: { x: 240, y: 680 },
    data: {
      label: 'End',
      endMessage: 'Onboarding complete. Employee is ready.',
      summaryFlag: true,
    },
  },
]

const INITIAL_EDGES = [
  { id: 'e1', source: 'start-1', target: 'task-1', animated: true },
  { id: 'e2', source: 'task-1', target: 'approval-1', animated: true },
  { id: 'e3', source: 'approval-1', target: 'auto-1', animated: true },
  { id: 'e4', source: 'auto-1', target: 'end-1', animated: true },
]

// ─── Node Defaults by Type ────────────────────────────────────────────────────
const NODE_DEFAULTS = {
  startNode: {
    label: 'Start',
    title: 'New Start',
    metadata: [],
  },
  taskNode: {
    label: 'New Task',
    title: 'New Task',
    description: '',
    assignee: '',
    dueDate: '',
    customFields: [],
  },
  approvalNode: {
    label: 'Approval',
    title: 'Approval Gate',
    approverRole: '',
    autoApproveThreshold: 80,
  },
  automatedNode: {
    label: 'Auto Step',
    title: 'Automated Step',
    selectedAction: '',
    actionParams: {},
  },
  endNode: {
    label: 'End',
    endMessage: 'Workflow complete.',
    summaryFlag: false,
  },
}

// ─── Hook ─────────────────────────────────────────────────────────────────────
export function useWorkflow() {
  const [nodes, setNodes, onNodesChange] = useNodesState(INITIAL_NODES)
  const [edges, setEdges, onEdgesChange] = useEdgesState(INITIAL_EDGES)
  const [selectedNode, setSelectedNode] = useState(null)
  const [simulationResult, setSimulationResult] = useState(null)
  const [isSimulating, setIsSimulating] = useState(false)
  const [validationError, setValidationError] = useState(null)

  // ── Connect nodes ──────────────────────────────────────────────────────────
  const onConnect = useCallback(
    params => setEdges(eds => addEdge({ ...params, animated: true }, eds)),
    [setEdges]
  )

  // ── Select a node ──────────────────────────────────────────────────────────
  const onNodeClick = useCallback((_, node) => {
    setSelectedNode(node)
  }, [])

  // ── Deselect on canvas click ───────────────────────────────────────────────
  const onPaneClick = useCallback(() => {
    setSelectedNode(null)
  }, [])

  // ── Add a new node to canvas ───────────────────────────────────────────────
  const addNode = useCallback(
    (type, position = { x: 300, y: 300 }) => {
      const id = `${type}-${uuidv4().slice(0, 6)}`
      const newNode = {
        id,
        type,
        position,
        data: { ...NODE_DEFAULTS[type] },
      }
      setNodes(nds => [...nds, newNode])
      setSelectedNode(newNode)
    },
    [setNodes]
  )

  // ── Delete selected node ───────────────────────────────────────────────────
  const deleteNode = useCallback(
    nodeId => {
      setNodes(nds => nds.filter(n => n.id !== nodeId))
      setEdges(eds => eds.filter(e => e.source !== nodeId && e.target !== nodeId))
      setSelectedNode(null)
    },
    [setNodes, setEdges]
  )

  // ── Delete an edge ─────────────────────────────────────────────────────────
  const deleteEdge = useCallback(
    edgeId => setEdges(eds => eds.filter(e => e.id !== edgeId)),
    [setEdges]
  )

  // ── Update node data from form ─────────────────────────────────────────────
  const updateNodeData = useCallback(
    (nodeId, newData) => {
      setNodes(nds =>
        nds.map(n => {
          if (n.id !== nodeId) return n
          const updated = { ...n, data: { ...n.data, ...newData } }
          // Keep label in sync with title for display
          if (newData.title) updated.data.label = newData.title
          if (newData.endMessage) updated.data.label = newData.endMessage
          setSelectedNode(updated)
          return updated
        })
      )
    },
    [setNodes]
  )

  // ── Validate before simulation ─────────────────────────────────────────────
  const validateWorkflow = useCallback(() => {
    const startNodes = nodes.filter(n => n.type === 'startNode')
    if (startNodes.length === 0) {
      return 'Workflow must have at least one Start node.'
    }
    if (startNodes.length > 1) {
      return 'Workflow can only have one Start node.'
    }
    const taskNodes = nodes.filter(n => n.type === 'taskNode')
    const missingTitle = taskNodes.find(n => !n.data?.title?.trim())
    if (missingTitle) {
      return `Task node "${missingTitle.id}" is missing a required title.`
    }
    return null
  }, [nodes])

  // ── Run simulation ─────────────────────────────────────────────────────────
  const runSimulation = useCallback(async () => {
    const error = validateWorkflow()
    if (error) {
      setValidationError(error)
      return
    }
    setValidationError(null)
    setIsSimulating(true)
    setSimulationResult(null)

    try {
      const result = await simulateWorkflow({ nodes, edges })
      setSimulationResult(result)
    } catch (err) {
      setSimulationResult({ success: false, error: err.message, steps: [] })
    } finally {
      setIsSimulating(false)
    }
  }, [nodes, edges, validateWorkflow])

  // ── Clear simulation ───────────────────────────────────────────────────────
  const clearSimulation = useCallback(() => {
    setSimulationResult(null)
    setValidationError(null)
  }, [])

  return {
    nodes,
    edges,
    selectedNode,
    simulationResult,
    isSimulating,
    validationError,
    onNodesChange,
    onEdgesChange,
    onConnect,
    onNodeClick,
    onPaneClick,
    addNode,
    deleteNode,
    deleteEdge,
    updateNodeData,
    runSimulation,
    clearSimulation,
  }
}
