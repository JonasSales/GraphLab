import type { VertexId } from './graph'

export interface ExecutionFrame {
  readonly index: number
  readonly kind: 'init' | 'discover' | 'visit' | 'inspect-edge' | 'relax' | 'reject-edge' | 'accept-edge' | 'backtrack' | 'finish'
  readonly codeLineId: string
  readonly message: string
  readonly activeVertex?: VertexId
  readonly activeEdge?: string
  readonly visited: readonly VertexId[]
  readonly candidateEdges?: readonly string[]
  readonly frontier: readonly VertexId[]
  readonly distances?: Readonly<Record<VertexId, number | null>>
  readonly predecessors?: Readonly<Record<VertexId, VertexId | null>>
  readonly selectedEdges?: readonly string[]
  readonly path?: readonly VertexId[]
  readonly pathEdges?: readonly string[]
  readonly components?: readonly (readonly VertexId[])[]
  readonly metrics: Readonly<Metrics>
}
export interface Metrics {
  visitedCount: number
  inspectedEdges: number
  relaxations: number
  acceptedEdges: number
}
export interface ExecutionSummary {
  readonly visitOrder: readonly VertexId[]
  readonly path?: readonly VertexId[]
  readonly pathEdges?: readonly string[]
  readonly cost?: number
  readonly hops?: number
  readonly selectedEdges?: readonly string[]
  readonly components?: readonly (readonly VertexId[])[]
}
export interface ExecutionResult {
  readonly status: 'completed' | 'unreachable' | 'forest'
  readonly frames: readonly ExecutionFrame[]
  readonly summary: ExecutionSummary
}
