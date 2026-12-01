export type VertexId = string
export interface Vertex {
  id: VertexId
  label: string
  position: { x: number; y: number }
}
export interface Edge {
  id: string
  source: VertexId
  target: VertexId
  weight: number
}
export interface Graph {
  schemaVersion: 1
  directed: boolean
  weighted: boolean
  vertices: Vertex[]
  edges: Edge[]
}
export type AlgorithmId = 'bfs' | 'dfs' | 'dijkstra' | 'prim' | 'kruskal'
export interface ExecutionOptions {
  source?: VertexId
  target?: VertexId
}
export type Validation<T> = { ok: true; value: T } | { ok: false; error: string }
