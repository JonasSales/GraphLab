import { adjacency } from '../graph/adjacency'
import type { Graph } from '../types/graph'
import { createTrace, finishSearch, initialTable } from './trace'

export function dfs(graph: Graph, source: string, target?: string) {
  const neighbors = adjacency(graph)
  const predecessors = initialTable<string | null>(graph, null)
  const incoming = new Map<string, string>()
  const discovered = new Set([source])
  const stack = [{ vertex: source, cursor: 0 }]
  const trace = createTrace(graph, () => ({ frontier: stack.map(frame => frame.vertex), predecessors, selectedEdges: [...incoming.values()] }))
  const { emit, visit, label, metrics } = trace
  visit(source)
  emit('init', 'init', `Visite ${label(source)} e coloque seu frame na pilha.`, { activeVertex: source })
  while (stack.length) {
    const top = stack[stack.length - 1]
    const u = top.vertex
    const neighbor = neighbors.get(u)?.[top.cursor++]
    if (!neighbor) {
      stack.pop()
      const next = stack.at(-1)?.vertex
      emit('backtrack', 'backtrack', next === undefined ? `${label(u)} sai da pilha, que agora está vazia.` :
        `${label(u)} sai da pilha. A busca retorna a ${label(next)}.`, next === undefined ? {} : { activeVertex: next })
      continue
    }
    const { vertex: v, edge } = neighbor
    const active = { activeVertex: u, activeEdge: edge.id }
    metrics.inspectedEdges++
    emit('inspect-edge', 'inspect', `Examine ${label(v)}, o próximo vizinho de ${label(u)}.`, active)
    if (discovered.has(v)) {
      emit('reject-edge', 'skip', `${label(v)} já foi visitado. Avance o índice deste frame.`, active)
      continue
    }
    discovered.add(v)
    predecessors[v] = u
    incoming.set(v, edge.id)
    stack.push({ vertex: v, cursor: 0 })
    visit(v)
    emit('visit', 'descend', `Registre ${label(u)} como predecessor de ${label(v)}, visite ${label(v)} e empilhe seu frame.`,
      { activeVertex: v, activeEdge: edge.id })
  }
  return finishSearch(trace, source, target, predecessors, incoming)
}
