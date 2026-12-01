import { effectiveWeight, lexical, validateGraph } from '../graph/model'
import type { ExecutionResult } from '../types/execution'
import type { AlgorithmId, ExecutionOptions, Graph, Validation } from '../types/graph'
import { bfs } from './bfs'
import { dfs } from './dfs'
import { dijkstra } from './dijkstra'
import { prim } from './prim'
import { kruskal } from './kruskal'

export function executionIssue(algorithm: AlgorithmId, graph: Graph, options: ExecutionOptions): string | null {
  if (!graph.vertices.length) return 'Crie pelo menos um vértice para executar um algoritmo.'
  if (algorithm === 'prim' || algorithm === 'kruskal') {
    if (graph.directed) return 'Prim e Kruskal exigem grafos não direcionados.'
  } else if (!graph.vertices.some(vertex => vertex.id === options.source)) {
    return 'Selecione uma origem existente.'
  }
  if (algorithm !== 'kruskal' && options.source !== undefined && !graph.vertices.some(vertex => vertex.id === options.source)) {
    return 'Selecione uma origem existente.'
  }
  if (algorithm !== 'prim' && algorithm !== 'kruskal' && options.target !== undefined &&
    !graph.vertices.some(vertex => vertex.id === options.target)) return 'Selecione um destino existente.'
  if (algorithm === 'dijkstra' && graph.edges.some(edge => effectiveWeight(graph, edge) < 0)) {
    return 'Dijkstra exige pesos efetivos não negativos.'
  }
  return null
}

export function runAlgorithm(algorithm: AlgorithmId, graph: Graph, options: ExecutionOptions = {}): Validation<ExecutionResult> {
  const validation = validateGraph(graph)
  if (!validation.ok) return validation
  const issue = executionIssue(algorithm, validation.value, options)
  if (issue) return { ok: false, error: issue }
  const source = options.source ?? validation.value.vertices.map(vertex => vertex.id).sort(lexical)[0]
  const normalized = validation.value
  switch (algorithm) {
    case 'bfs': return { ok: true, value: bfs(normalized, source, options.target) }
    case 'dfs': return { ok: true, value: dfs(normalized, source, options.target) }
    case 'dijkstra': return { ok: true, value: dijkstra(normalized, source, options.target) }
    case 'prim': return { ok: true, value: prim(normalized, source) }
    case 'kruskal': return { ok: true, value: kruskal(normalized) }
  }
}
