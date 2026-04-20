import { useCallback, useRef } from 'react'
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
} from 'reactflow'
import StartNode from '../nodes/StartNode'
import TaskNode from '../nodes/TaskNode'
import ApprovalNode from '../nodes/ApprovalNode'
import AutomatedNode from '../nodes/AutomatedNode'
import EndNode from '../nodes/EndNode'
import styles from './Canvas.module.css'

// Register custom node types — defined outside component to avoid re-renders
const NODE_TYPES = {
  startNode: StartNode,
  taskNode: TaskNode,
  approvalNode: ApprovalNode,
  automatedNode: AutomatedNode,
  endNode: EndNode,
}

// Minimap node color map
const minimapColor = node => {
  const colors = {
    startNode: '#34d89b',
    taskNode: '#4f7dff',
    approvalNode: '#f5a623',
    automatedNode: '#a78bfa',
    endNode: '#f87171',
  }
  return colors[node.type] || '#555a72'
}

export default function Canvas({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onConnect,
  onNodeClick,
  onPaneClick,
  onEdgeClick,
  addNode,
}) {
  const reactFlowWrapper = useRef(null)
  const reactFlowInstance = useRef(null)

  // ── Drag-over: allow drop ────────────────────────────────────────────────
  const onDragOver = useCallback(e => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }, [])

  // ── Drop: create node at cursor position ─────────────────────────────────
  const onDrop = useCallback(
    e => {
      e.preventDefault()
      const type = e.dataTransfer.getData('application/reactflow')
      if (!type || !reactFlowInstance.current) return

      const bounds = reactFlowWrapper.current.getBoundingClientRect()
      const position = reactFlowInstance.current.project({
        x: e.clientX - bounds.left,
        y: e.clientY - bounds.top,
      })

      addNode(type, position)
    },
    [addNode]
  )

  // ── Edge click: delete on click ──────────────────────────────────────────
  const handleEdgeClick = useCallback(
    (_, edge) => {
      onEdgeClick(edge.id)
    },
    [onEdgeClick]
  )

  return (
    <div className={styles.wrapper} ref={reactFlowWrapper}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        onEdgeClick={handleEdgeClick}
        onInit={inst => { reactFlowInstance.current = inst }}
        onDrop={onDrop}
        onDragOver={onDragOver}
        nodeTypes={NODE_TYPES}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        deleteKeyCode="Delete"
        edgeUpdaterRadius={10}
        defaultEdgeOptions={{
          animated: true,
          style: { stroke: '#4f7dff', strokeWidth: 2, opacity: 0.7 },
        }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color="#2a2e42"
        />
        <Controls showInteractive={false} />
        <MiniMap
          nodeColor={minimapColor}
          maskColor="rgba(15,17,23,0.7)"
          style={{ bottom: 48 }}
        />
      </ReactFlow>

      {/* Keyboard shortcut hint */}
      <div className={styles.hint}>
        <span>Click edge to delete</span>
        <span className={styles.sep}>·</span>
        <span>Del key removes selected</span>
        <span className={styles.sep}>·</span>
        <span>Drag from handles to connect</span>
      </div>
    </div>
  )
}
