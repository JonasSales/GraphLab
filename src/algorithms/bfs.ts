import { adjacency } from '../graph/adjacency'
import type { Graph } from '../types/graph'
import { createTrace, finishSearch, initialTable } from './trace'

export function bfs(graph: Graph, source: string, target?: string) {
  const neighbors = adjacency(graph)
  const levels = initialTable<number | null>(graph, null)
  const predecessors = initialTable<string | null>(graph, null)
  const incoming = new Map<string, string>()
  const queue = [source]
  let head = 0
  levels[source] = 0
  const trace = createTrace(graph, () => ({ frontier: queue.slice(head), distances: levels, predecessors, selectedEdges: [...incoming.values()] }))
  const { emit, visit, label, metrics } = trace
  emit('init', 'init', `Marque ${label(source)} no nível 0 e coloque-o no fim da fila.`, { activeVertex: source })
  while (head < queue.length) {
    const u = queue[head++]
    visit(u)
    emit('visit', 'visit', `Retire ${label(u)} do início da fila e visite-o.`, { activeVertex: u })
    for (const { vertex: v, edge } of neighbors.get(u) ?? []) {
      const active = { activeVertex: u, activeEdge: edge.id }
      metrics.inspectedEdges++
      emit('inspect-edge', 'inspect', `Examine a ligação de ${label(u)} para ${label(v)}.`, active)
      if (levels[v] !== null) {
        emit('reject-edge', 'skip', `${label(v)} já foi descoberto. Continue para a próxima ligação.`, active)
        continue
      }
      predecessors[v] = u
      levels[v] = (levels[u] ?? 0) + 1
      incoming.set(v, edge.id)
      queue.push(v)
      emit('discover', 'discover', `Descubra ${label(v)} no nível ${levels[v]} e coloque-o no fim da fila.`, active)
    }
  }
  return finishSearch(trace, source, target, predecessors, incoming)
}
