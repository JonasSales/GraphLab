import { adjacency } from '../graph/adjacency'
import type { Neighbor } from '../graph/adjacency'
import { lexical } from '../graph/model'
import type { Graph } from '../types/graph'
import { MinHeap } from './heap'
import { createTrace } from './trace'

type Candidate = Neighbor & { source: string }

export function prim(graph: Graph, source: string) {
  const neighbors = adjacency(graph)
  const inTree = new Set<string>()
  const components: string[][] = []
  const selected: string[] = []
  const heap = new MinHeap<Candidate>((a, b) => a.weight - b.weight || lexical(a.edge.id, b.edge.id))
  const trace = createTrace(graph, () => ({ frontier: [], candidateEdges: heap.ordered().map(candidate => candidate.edge.id), selectedEdges: selected, components }))
  const { emit, visit, label, metrics } = trace
  let cost = 0
  const roots = [source, ...graph.vertices.map(vertex => vertex.id).sort(lexical).filter(id => id !== source)]
  function addCandidates(u: string) {
    for (const neighbor of neighbors.get(u) ?? []) {
      const { vertex: v, edge, weight } = neighbor
      metrics.inspectedEdges++
      const active = { activeVertex: u, activeEdge: edge.id }
      if (inTree.has(v)) {
        emit('reject-edge', 'inside', `Ignore ${label(u)}–${label(v)} porque ambos os extremos já estão incluídos.`, active)
      } else {
        heap.push({ ...neighbor, source: u })
        emit('inspect-edge', 'candidates', `Insira ${label(u)}–${label(v)} no heap, com peso ${weight}.`, active)
      }
    }
  }
  emit('init', 'init', 'Comece com floresta vazia e um heap de arestas candidatas.')
  for (const root of roots) {
    if (inTree.has(root)) continue
    const component = [root]
    components.push(component)
    inTree.add(root)
    visit(root)
    emit('visit', 'root', `Comece uma componente por ${label(root)}.`, { activeVertex: root })
    addCandidates(root)
    for (let candidate = heap.pop(); candidate; candidate = heap.pop()) {
      const { source: u, vertex: v, edge, weight } = candidate
      const active = { activeVertex: v, activeEdge: edge.id }
      emit('inspect-edge', 'inspect', `Retire ${label(u)}–${label(v)}, candidata de menor peso (${weight}).`, active)
      if (inTree.has(v)) {
        emit('reject-edge', 'skip', `Descarte ${label(u)}–${label(v)} porque ${label(v)} já entrou na árvore.`, active)
        continue
      }
      cost += weight
      selected.push(edge.id)
      inTree.add(v)
      component.push(v)
      visit(v)
      metrics.acceptedEdges++
      emit('accept-edge', 'accept', `Aceite ${label(u)}–${label(v)} e inclua ${label(v)}. O custo acumulado é ${cost}.`, active)
      addCandidates(v)
    }
  }
  return trace.finish(components.length === 1 ? 'completed' : 'forest',
    `${components.length === 1 ? 'Árvore' : 'Floresta'} geradora mínima com ${selected.length} arestas e custo ${cost}.`,
    { components, selectedEdges: selected, cost })
}
