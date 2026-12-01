import type { ExecutionFrame, ExecutionResult, ExecutionSummary, Metrics } from '../types/execution'
import type { Graph } from '../types/graph'

type Snapshot = Pick<ExecutionFrame, 'activeVertex' | 'activeEdge' | 'path' | 'pathEdges'>
type StateProvider = () => Pick<ExecutionFrame, 'frontier' | 'distances' | 'predecessors' | 'selectedEdges' | 'components' | 'candidateEdges'>

export function createTrace(graph: Graph, getState: StateProvider) {
  const frames: ExecutionFrame[] = []
  const visited: string[] = []
  const metrics: Metrics = { visitedCount: 0, inspectedEdges: 0, relaxations: 0, acceptedEdges: 0 }
  const labels = new Map(graph.vertices.map(({ id, label }) => [id, label]))
  const label = (vertex: string) => labels.get(vertex) ?? vertex
  function visit(vertex: string) {
    visited.push(vertex)
    metrics.visitedCount++
  }
  function emit(kind: ExecutionFrame['kind'], codeLineId: string, message: string, snapshot: Snapshot = {}) {
    const state = getState()
    frames.push(Object.freeze({
      index: frames.length, kind, codeLineId, message, ...snapshot,
      visited: Object.freeze([...visited]), frontier: Object.freeze([...state.frontier]),
      ...(state.distances && { distances: Object.freeze({ ...state.distances }) }),
      ...(state.predecessors && { predecessors: Object.freeze({ ...state.predecessors }) }),
      ...(state.candidateEdges && { candidateEdges: Object.freeze([...state.candidateEdges]) }),
      ...(state.selectedEdges && { selectedEdges: Object.freeze([...state.selectedEdges]) }),
      ...(state.components && { components: Object.freeze(state.components.map(group => Object.freeze([...group]))) }),
      metrics: Object.freeze({ ...metrics }),
    }))
  }
  function finish(status: ExecutionResult['status'], message: string, summary: Omit<ExecutionSummary, 'visitOrder'> = {}): ExecutionResult {
    const completedSummary = Object.freeze({
      ...summary, visitOrder: Object.freeze([...visited]),
      ...(summary.path && { path: Object.freeze([...summary.path]) }),
      ...(summary.pathEdges && { pathEdges: Object.freeze([...summary.pathEdges]) }),
      ...(summary.selectedEdges && { selectedEdges: Object.freeze([...summary.selectedEdges]) }),
      ...(summary.components && { components: Object.freeze(summary.components.map(group => Object.freeze([...group]))) }),
    })
    emit('finish', 'finish', message, completedSummary.path ? { path: completedSummary.path, pathEdges: completedSummary.pathEdges } : {})
    return Object.freeze({ status, frames: Object.freeze(frames), summary: completedSummary })
  }
  return { emit, visit, metrics, label, finish }
}

export function initialTable<T>(graph: Graph, value: T) {
  return Object.fromEntries(graph.vertices.map(vertex => [vertex.id, value])) as Record<string, T>
}

export function finishSearch(trace: ReturnType<typeof createTrace>, source: string, target: string | undefined,
  predecessors: Record<string, string | null>, incomingEdges: Map<string, string>, distances?: Record<string, number | null>) {
  if (target === undefined) return trace.finish('completed', 'Exploração concluída. Consulte os predecessores e a ordem de visita.')
  const reversedPath: string[] = []
  const reversedEdges: string[] = []
  const seen = new Set<string>()
  let current: string | null = target
  while (current !== null && !seen.has(current)) {
    reversedPath.push(current)
    if (current === source) {
      const path = reversedPath.reverse()
      const hops = reversedEdges.length
      const pathEdges = reversedEdges.reverse()
      const cost = distances?.[target]
      const summary = { path, pathEdges, hops, ...(cost !== undefined && cost !== null ? { cost } : {}) }
      return trace.finish('completed', `Caminho encontrado · ${path.map(trace.label).join(' → ')}.`, summary)
    }
    seen.add(current)
    const edge = incomingEdges.get(current)
    if (edge !== undefined) reversedEdges.push(edge)
    current = predecessors[current] ?? null
  }
  return trace.finish('unreachable', `${trace.label(target)} é inalcançável a partir de ${trace.label(source)}.`)
}
