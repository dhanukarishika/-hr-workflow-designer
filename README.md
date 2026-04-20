# HR Workflow Designer

A drag-and-drop workflow builder for HR processes, built with React + Vite + React Flow.

---

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:5173

---

## Architecture Decisions

### State Management — `useWorkflow` hook
All workflow state (nodes, edges, selection, simulation) lives in a single custom hook. This centralises mutations and makes the hook the single source of truth, keeping components purely presentational. No external state library was needed at this scale, but the pattern is compatible with Zustand or Context if the app grows.

### Node Forms — per-type components in `NodeForm.jsx`
Each node type has its own form component (`StartForm`, `TaskForm`, etc.), all rendered by a shared `NodeForm` dispatcher. All fields are controlled components bound to `useWorkflow.updateNodeData`, which patches the node's `data` object and keeps the canvas label in sync automatically.

### Mock API — `src/api/mockApi.js`
`getAutomations()` and `simulateWorkflow()` are async functions with artificial delays to simulate real network calls. The simulate function performs a BFS traversal from the Start node and returns a step-by-step execution log. Swapping these for real API calls requires only changing this file.

### Custom Node Types
Each node type (`StartNode`, `TaskNode`, etc.) is a React Flow custom node with:
- Colour-coded type badges
- Inline metadata preview
- Source/target handles positioned at top/bottom

### Drag-and-Drop
Two interaction modes for adding nodes:
1. **Drag from sidebar** — uses `dataTransfer` and React Flow's `project()` to place node at drop position
2. **Click in sidebar** — adds node at a default canvas position

---

## Assumptions

- One Start node per workflow (validated before simulation)
- Task node `title` is the only required field
- Clicking an edge deletes it immediately (no confirmation)
- `Delete` key removes selected nodes/edges (built into React Flow)
- Simulation is purely client-side; no real execution occurs

---

## What Can Be Improved

| Area | Improvement |
|------|-------------|
| Persistence | Save/load workflows via localStorage or a backend |
| Edge labels | Show condition labels on edges (e.g. "Approved / Rejected") |
| Undo/redo | Implement history stack in `useWorkflow` |
| Node validation | Per-field inline error messages instead of pre-run validation |
| Versioning | Track workflow versions with timestamps |
| Export | Download workflow as JSON or visual PNG |
| Auth | User roles (admin/viewer) for workflow access |
| Real API | Replace mock API with actual HR system integrations |
| Tests | Unit tests for `useWorkflow` hook and simulation logic |

---

## Folder Structure

```
src/
├── api/
│   └── mockApi.js          # Mock GET /automations + POST /simulate
├── components/
│   ├── Canvas.jsx           # React Flow wrapper with drag-drop
│   ├── Canvas.module.css
│   ├── NodeForm.jsx         # Per-type config forms (controlled)
│   ├── NodeForm.module.css
│   ├── Sidebar.jsx          # Node type palette
│   ├── Sidebar.module.css
│   ├── SimulationPanel.jsx  # Run + step-log display
│   └── SimulationPanel.module.css
├── hooks/
│   └── useWorkflow.js       # Central state + business logic
├── nodes/
│   ├── StartNode.jsx
│   ├── TaskNode.jsx
│   ├── ApprovalNode.jsx
│   ├── AutomatedNode.jsx
│   ├── EndNode.jsx
│   └── nodes.module.css
├── App.jsx                  # Root layout
├── App.module.css
├── index.css                # Global CSS variables + resets
└── main.jsx
```
