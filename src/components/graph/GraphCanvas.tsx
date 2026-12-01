import { useEffect, useId, useRef, useState } from 'react'
import { BaseEdge, Background, ConnectionMode, Handle, MarkerType, Panel, Position, ReactFlow } from '@xyflow/react'
import type { Edge as FlowEdge, EdgeProps, Node, NodeProps, ReactFlowInstance } from '@xyflow/react'
import { LocateFixed, Minus, Plus, Spline } from 'lucide-react'
import type { ExecutionFrame } from '../../types/execution'
import type { Graph, Vertex } from '../../types/graph'
import { edgeKey } from '../../graph/model'
import { useLab } from '../../store/lab'
import { save } from '../../store/storage'
import type { Validation } from '../../types/graph'

type VisualNode = Node<{ label: string; state: string; caption: string }>
type VisualEdge = FlowEdge<{ opposite: boolean }>
const nodeOrigin: [number, number] = [0.5, 0.5]

function CanvasNode({ data }: NodeProps<VisualNode>) {
  return <div className={`graph-node state-${data.state}`} title={data.label}>
    <Handle type="target" position={Position.Left} className="graph-handle inner-handle" isConnectableStart={false} />
    <span className="node-label">{data.label}</span>
    {data.caption && <span className="node-caption">{data.caption}</span>}
    <Handle type="source" position={Position.Right} className="graph-handle" />
  </div>
}

function CanvasEdge({ id, sourceX, sourceY, targetX, targetY, markerEnd, style, label, data }: EdgeProps<VisualEdge>) {
  const dx = targetX - sourceX, dy = targetY - sourceY
  const distance = Math.hypot(dx, dy) || 1
  const ux = dx / distance, uy = dy / distance
  const curve = data?.opposite ? 27 : 0
  const controlX = (sourceX + targetX) / 2 - uy * curve
  const controlY = (sourceY + targetY) / 2 + ux * curve
  const startDistance = Math.hypot(controlX - sourceX, controlY - sourceY) || 1
  const endDistance = Math.hypot(controlX - targetX, controlY - targetY) || 1
  const padding = Math.min(25, distance / 3)
  const x1 = sourceX + (controlX - sourceX) / startDistance * padding
  const y1 = sourceY + (controlY - sourceY) / startDistance * padding
  const x2 = targetX + (controlX - targetX) / endDistance * padding
  const y2 = targetY + (controlY - targetY) / endDistance * padding
  const path = `M ${x1} ${y1} Q ${controlX} ${controlY} ${x2} ${y2}`
  return <BaseEdge id={id} path={path} markerEnd={markerEnd} style={style} label={label}
    labelX={(x1 + 2 * controlX + x2) / 4} labelY={(y1 + 2 * controlY + y2) / 4}
    labelShowBg labelBgPadding={[7, 4]} labelBgBorderRadius={5} />
}
const nodeTypes = { vertex: CanvasNode }
const edgeTypes = { connection: CanvasEdge }

export function GraphCanvas({ graph, frame, locked, addMode, report }: {
  graph: Graph; frame?: ExecutionFrame; locked: boolean; addMode: boolean; report: (result: Validation<Graph>, message?: string) => boolean
}) {
  const id = useId().replaceAll(':', '')
  const revision = useLab(state => state.graphRevision)
  const [flow, setFlow] = useState<ReactFlowInstance<VisualNode, VisualEdge>>()
  const lastRevision = useRef(revision)
  const solutionVertices = new Set(frame?.path)
  const solutionEdges = new Set(frame?.pathEdges ?? (frame?.kind === 'finish' ? frame.selectedEdges : []))
  const selected = new Set(frame?.selectedEdges)
  const candidates = new Set(frame?.candidateEdges)
  const visited = new Set(frame?.visited), frontier = new Set(frame?.frontier)
  const pairs = new Set(graph.edges.map(edge => edgeKey(edge.source, edge.target, true)))
  const labels = new Map(graph.vertices.map(vertex => [vertex.id, vertex.label]))
  const flowIds = new Map(graph.vertices.map((vertex, index) => [vertex.id, `vertice-${index}`]))
  const modelIds = new Map([...flowIds].map(([model, visual]) => [visual, model]))

  useEffect(() => {
    if (!flow || lastRevision.current === revision) return
    lastRevision.current = revision
    void flow.fitView({ padding: 0.24 })
  }, [flow, revision])

  const nodes: VisualNode[] = graph.vertices.map(vertex => {
    const state = solutionVertices.has(vertex.id) ? 'solution' : frame?.activeVertex === vertex.id ? 'active'
      : frontier.has(vertex.id) ? 'frontier' : visited.has(vertex.id) ? 'visited' : 'idle'
    const caption = { solution: 'Caminho', active: 'Atual', frontier: 'Fronteira', visited: 'Visitado', idle: '' }[state]
    return { id: flowIds.get(vertex.id) ?? vertex.id, type: 'vertex', position: vertex.position, data: { label: vertex.label, state, caption } }
  })
  const edges: VisualEdge[] = graph.edges.map((edge, index) => {
    const state = solutionEdges.has(edge.id) ? 'solution' : edge.id === frame?.activeEdge ? 'active'
      : selected.has(edge.id) ? 'visited' : candidates.has(edge.id) ? 'frontier' : 'idle'
    const color = `var(--graph-${state})`
    return { id: `aresta-${index}`, source: flowIds.get(edge.source) ?? edge.source, target: flowIds.get(edge.target) ?? edge.target, type: 'connection', label: graph.weighted ? String(edge.weight) : undefined,
      data: { opposite: graph.directed && pairs.has(edgeKey(edge.target, edge.source, true)) },
      ariaLabel: `${labels.get(edge.source)} ${graph.directed ? 'para' : 'e'} ${labels.get(edge.target)}${graph.weighted ? `, peso ${edge.weight}` : ''}`,
      style: { stroke: color, strokeWidth: state === 'solution' ? 4.5 : 2.2, strokeDasharray: state === 'active' ? '6 5' : undefined },
      markerEnd: graph.directed ? { type: MarkerType.ArrowClosed, color, width: 17, height: 17 } : undefined }
  })
  return <div className={`canvas-area ${addMode && !locked ? 'add-mode' : ''}`} role="group" aria-label="Editor visual do grafo">
    <ReactFlow<VisualNode, VisualEdge> id={id} nodes={nodes} edges={edges} nodeTypes={nodeTypes} edgeTypes={edgeTypes}
      nodeOrigin={nodeOrigin} onInit={setFlow} fitView fitViewOptions={{ padding: 0.24 }} minZoom={0.15} maxZoom={2.5}
      nodesDraggable={!locked} nodesConnectable={!locked} nodesFocusable={false} edgesFocusable={false}
      elementsSelectable={false} deleteKeyCode={null} disableKeyboardA11y connectionMode={ConnectionMode.Loose}
      onNodesChange={changes => {
        const moves = new Map<string, Vertex['position']>()
        let ended = false
        for (const change of changes) if (change.type === 'position' && change.position) {
          const vertex = modelIds.get(change.id)
          if (vertex !== undefined) moves.set(vertex, change.position)
          ended ||= change.dragging === false
        }
        if (moves.size) {
          const lab = useLab.getState()
          lab.moveVertices(moves)
          if (ended) persistPosition(useLab.getState().graph)
        }
      }}
      onNodeDragStop={() => persistPosition(useLab.getState().graph)}
      onConnect={({ source, target }) => {
        const from = modelIds.get(source), to = modelIds.get(target)
        if (!locked && from !== undefined && to !== undefined) report(useLab.getState().addEdge(from, to, 1), 'Aresta adicionada.')
      }}
      onPaneClick={event => {
        if (addMode && flow && !locked) report(useLab.getState().addVertex(undefined, flow.screenToFlowPosition({ x: event.clientX, y: event.clientY })))
      }}
      panOnDrag={!addMode} zoomOnScroll={false} colorMode="light"
      ariaLabelConfig={{ 'controls.ariaLabel': 'Controles do canvas', 'handle.ariaLabel': 'Ponto de conexão' }}
      proOptions={{ hideAttribution: true }}>
      <Background gap={22} size={1.4} color="var(--grid-dot)" />
      {!nodes.length && <Panel position="top-center"><span className="canvas-empty">Adicione um vértice para começar.</span></Panel>}
      <Panel position="bottom-left">
        <div className="zoom-controls">
          <button type="button" className="icon-button" aria-label="Mais zoom" onClick={() => void flow?.zoomIn()}><Plus aria-hidden="true" /></button>
          <button type="button" className="icon-button" aria-label="Menos zoom" onClick={() => void flow?.zoomOut()}><Minus aria-hidden="true" /></button>
          <button type="button" className="icon-button" aria-label="Enquadrar grafo" onClick={() => void flow?.fitView({ padding: 0.24 })}><LocateFixed aria-hidden="true" /></button>
        </div>
      </Panel>
    </ReactFlow>
    {addMode && !locked && <p className="canvas-hint"><Spline size={15} aria-hidden="true" /> Clique no fundo para adicionar um vértice.</p>}
  </div>
}

function persistPosition(graph: Graph) {
  save('graph', graph)
}
