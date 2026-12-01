import type { Edge, Graph, VertexId } from '../types/graph'
import { effectiveWeight, lexical } from './model'

export interface Neighbor { vertex: VertexId; edge: Edge; weight: number }
export function adjacency(graph: Graph) {
  const result = new Map(graph.vertices.map(({ id }) => [id, [] as Neighbor[]]))
  for (const edge of graph.edges) {
    const weight = effectiveWeight(graph, edge)
    result.get(edge.source)?.push({ vertex: edge.target, edge, weight })
    if (!graph.directed) result.get(edge.target)?.push({ vertex: edge.source, edge, weight })
  }
  for (const neighbors of result.values()) neighbors.sort((a, b) => lexical(a.vertex, b.vertex))
  return result
}

export function adjacencyMatrix(graph: Graph) {
  const list = adjacency(graph)
  return graph.vertices.map(({ id }) => {
    const row = new Map(list.get(id)?.map(({ vertex, weight }) => [vertex, weight]))
    return graph.vertices.map(({ id: target }) => row.get(target) ?? (graph.weighted ? null : 0))
  })
}

export function graphStats(graph: Graph) {
  const list = adjacency(graph)
  const incoming = new Map(graph.vertices.map(vertex => [vertex.id, 0]))
  for (const edge of graph.edges) incoming.set(edge.target, (incoming.get(edge.target) ?? 0) + 1)
  const n = graph.vertices.length
  return {
    density: n < 2 ? null : graph.edges.length * (graph.directed ? 1 : 2) / (n * (n - 1)),
    degrees: graph.vertices.map(vertex => ({ vertex, incoming: incoming.get(vertex.id) ?? 0, outgoing: list.get(vertex.id)?.length ?? 0 })),
  }
}
