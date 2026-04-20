// ─── Mock API Layer ──────────────────────────────────────────────────────────
// Simulates async API calls with artificial delay

const delay = (ms = 300) => new Promise(res => setTimeout(res, ms))

// GET /automations
export async function getAutomations() {
  await delay(200)
  return [
    {
      id: 'send_email',
      label: 'Send Email',
      params: ['to', 'subject', 'body'],
    },
    {
      id: 'send_slack',
      label: 'Send Slack Message',
      params: ['channel', 'message'],
    },
    {
      id: 'generate_doc',
      label: 'Generate Document',
      params: ['template', 'recipient'],
    },
    {
      id: 'update_hris',
      label: 'Update HRIS Record',
      params: ['employee_id', 'field', 'value'],
    },
    {
      id: 'schedule_interview',
      label: 'Schedule Interview',
      params: ['candidate', 'interviewer', 'datetime'],
    },
    {
      id: 'trigger_webhook',
      label: 'Trigger Webhook',
      params: ['url', 'method', 'payload'],
    },
  ]
}

// POST /simulate
export async function simulateWorkflow(workflowData) {
  await delay(800)

  const { nodes, edges } = workflowData

  // Build adjacency map
  const adjacency = {}
  edges.forEach(e => {
    if (!adjacency[e.source]) adjacency[e.source] = []
    adjacency[e.source].push(e.target)
  })

  // Find start node
  const startNode = nodes.find(n => n.type === 'startNode')
  if (!startNode) {
    return {
      success: false,
      error: 'No Start node found. Workflow must begin with a Start node.',
      steps: [],
    }
  }

  // BFS traversal to simulate execution order
  const steps = []
  const visited = new Set()
  const queue = [startNode.id]

  while (queue.length > 0) {
    const currentId = queue.shift()
    if (visited.has(currentId)) continue
    visited.add(currentId)

    const node = nodes.find(n => n.id === currentId)
    if (!node) continue

    const step = buildStep(node, steps.length + 1)
    steps.push(step)

    const next = adjacency[currentId] || []
    next.forEach(nid => {
      if (!visited.has(nid)) queue.push(nid)
    })
  }

  // Check for unvisited nodes (disconnected)
  const unvisited = nodes.filter(n => !visited.has(n.id))

  return {
    success: true,
    totalSteps: steps.length,
    disconnectedNodes: unvisited.map(n => n.data?.label || n.id),
    steps,
    executedAt: new Date().toISOString(),
  }
}

function buildStep(node, index) {
  const data = node.data || {}
  const typeMessages = {
    startNode: `▶ Workflow initiated: "${data.title || 'Start'}"`,
    taskNode: `📋 Task assigned: "${data.title || 'Unnamed Task'}" → Assignee: ${data.assignee || 'Unassigned'}, Due: ${data.dueDate || 'No date'}`,
    approvalNode: `✅ Approval gate: "${data.title || 'Approval'}" → Role: ${data.approverRole || 'Any'}, Threshold: ${data.autoApproveThreshold ?? 'N/A'}%`,
    automatedNode: `⚡ Automation: "${data.title || 'Auto Step'}" → Action: ${data.selectedAction || 'None'}`,
    endNode: `🏁 Workflow ended: "${data.endMessage || 'Complete'}" (Summary: ${data.summaryFlag ? 'Yes' : 'No'})`,
  }

  return {
    step: index,
    nodeId: node.id,
    nodeType: node.type,
    label: data.label || data.title || node.id,
    status: 'executed',
    message: typeMessages[node.type] || `Executed node: ${node.id}`,
    timestamp: new Date(Date.now() + index * 250).toISOString(),
  }
}
