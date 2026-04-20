import { useState } from 'react'
import { ReactFlowProvider } from 'reactflow'
import { useWorkflow } from './hooks/useWorkflow'
import Sidebar from './components/Sidebar'
import Canvas from './components/Canvas'
import NodeForm from './components/NodeForm'
import SimulationPanel from './components/SimulationPanel'
import styles from './App.module.css'

// ─── Right panel tab definitions ─────────────────────────────────────────────
const RIGHT_TABS = [
  { id: 'config', label: 'Configure' },
  { id: 'simulate', label: 'Simulate' },
]

export default function App() {
  const [rightTab, setRightTab] = useState('config')

  const {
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
  } = useWorkflow()

  // Switch to simulate tab automatically when running
  const handleRunSimulation = () => {
    setRightTab('simulate')
    runSimulation()
  }

  return (
    <ReactFlowProvider>
      <div className={styles.app}>
        {/* ── Top bar ──────────────────────────────────────────────────── */}
        <header className={styles.topbar}>
          <div className={styles.topbarLeft}>
            <div className={styles.topbarLogo}>
              <span className={styles.logoMark}>HR</span>
              <span className={styles.logoText}>Workflow Designer</span>
            </div>
            <div className={styles.topbarDivider} />
            <div className={styles.workflowName}>Onboarding Workflow</div>
          </div>

          <div className={styles.topbarCenter}>
            <div className={styles.stats}>
              <StatPill label="Nodes" value={nodes.length} color="var(--accent-blue)" />
              <StatPill label="Connections" value={edges.length} color="var(--accent-green)" />
            </div>
          </div>

          <div className={styles.topbarRight}>
            <button
              className={styles.runTopBtn}
              onClick={handleRunSimulation}
              disabled={isSimulating}
            >
              {isSimulating ? (
                <><span className={styles.topSpinner} />Running...</>
              ) : (
                <>▶ Run Workflow</>
              )}
            </button>
          </div>
        </header>

        {/* ── Main layout ──────────────────────────────────────────────── */}
        <div className={styles.main}>
          {/* Left: Node palette */}
          <Sidebar onAddNode={addNode} />

          {/* Center: Canvas */}
          <Canvas
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            onEdgeClick={deleteEdge}
            addNode={addNode}
          />

          {/* Right: Config + Simulate panel */}
          <aside className={styles.rightPanel}>
            {/* Tab bar */}
            <div className={styles.tabBar}>
              {RIGHT_TABS.map(tab => (
                <button
                  key={tab.id}
                  className={`${styles.tab} ${rightTab === tab.id ? styles.tabActive : ''}`}
                  onClick={() => setRightTab(tab.id)}
                >
                  {tab.label}
                  {tab.id === 'simulate' && (simulationResult || isSimulating) && (
                    <span className={styles.tabDot} />
                  )}
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div className={styles.tabContent}>
              {rightTab === 'config' && (
                selectedNode ? (
                  <NodeForm
                    node={selectedNode}
                    onUpdate={updateNodeData}
                    onDelete={deleteNode}
                  />
                ) : (
                  <EmptyConfig />
                )
              )}

              {rightTab === 'simulate' && (
                <SimulationPanel
                  result={simulationResult}
                  isSimulating={isSimulating}
                  validationError={validationError}
                  onRun={handleRunSimulation}
                  onClear={clearSimulation}
                />
              )}
            </div>
          </aside>
        </div>
      </div>
    </ReactFlowProvider>
  )
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatPill({ label, value, color }) {
  return (
    <div className={styles.statPill}>
      <span className={styles.statDot} style={{ background: color }} />
      <span className={styles.statValue}>{value}</span>
      <span className={styles.statLabel}>{label}</span>
    </div>
  )
}

function EmptyConfig() {
  return (
    <div className={styles.emptyConfig}>
      <div className={styles.emptyConfigIcon}>⚙</div>
      <div className={styles.emptyConfigTitle}>No node selected</div>
      <div className={styles.emptyConfigText}>
        Click any node on the canvas to configure its properties
      </div>
    </div>
  )
}
