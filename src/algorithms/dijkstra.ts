import { adjacency } from '../graph/adjacency'
import { lexical } from '../graph/model'
import type { Graph } from '../types/graph'
import { MinHeap } from './heap'
import { createTrace, finishSearch, initialTable } from './trace'

export function dijkstra(graph: Graph, source: string, target?: string) {
  const neighbors = adjacency(graph)
  const finalized = new Set<string>()
  const distances = initialTable<number | null>(graph, null)
  const predecessors = initialTable<string | null>(graph, null)
  const incoming = new Map<string, string>()
  const heap = new MinHeap<{ vertex: string; distance: number }>((a, b) => a.distance - b.distance || lexical(a.vertex, b.vertex))
  distances[source] = 0
  heap.push({ vertex: source, distance: 0 })
  const trace = createTrace(graph, () => ({
    frontier: [...new Set(heap.ordered().filter(entry => !finalized.has(entry.vertex) && distances[entry.vertex] === entry.distance).map(entry => entry.vertex))],
    distances, predecessors, selectedEdges: [...incoming.values()],
  }))
  const { emit, visit, label, metrics } = trace
  emit('init', 'init', `Atribua distância 0 a ${label(source)}. Todos os outros vértices começam com distância ∞.`, { activeVertex: source })
  for (let entry = heap.pop(); entry; entry = heap.pop()) {
    const { vertex: u, distance } = entry
    if (distances[u] !== distance || finalized.has(u)) {
      emit('reject-edge', 'stale', `Descarte a entrada obsoleta de ${label(u)} com distância ${distance}. A distância atual é ${distances[u]}.`, { activeVertex: u })
      continue
    }
    finalized.add(u)
    visit(u)
    emit('visit', 'visit', `Finalize ${label(u)} com distância ${distance}, a menor disponível no heap.`, { activeVertex: u })
    for (const { vertex: v, edge, weight } of neighbors.get(u) ?? []) {
      const active = { activeVertex: u, activeEdge: edge.id }
      const candidate = distance + weight
      const previous = distances[v]
      const comparison = `${distance} + ${weight} = ${candidate}. A distância atual de ${label(v)} é ${previous ?? '∞'}.`
      metrics.inspectedEdges++
      emit('inspect-edge', 'inspect', comparison, active)
      if (finalized.has(v) || (previous !== null && candidate >= previous)) {
        emit('reject-edge', 'skip', `${comparison} ${finalized.has(v) ? 'O destino já foi finalizado.' : 'A distância permanece igual.'}`, active)
        continue
      }
      distances[v] = candidate
      predecessors[v] = u
      incoming.set(v, edge.id)
      heap.push({ vertex: v, distance: candidate })
      metrics.relaxations++
      emit('relax', 'relax', `${comparison} Melhore a distância para ${candidate} e atualize o predecessor.`, active)
    }
  }
  return finishSearch(trace, source, target, predecessors, incoming, distances)
}
