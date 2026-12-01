import { effectiveWeight, lexical } from '../graph/model'
import type { Graph } from '../types/graph'
import { createTrace } from './trace'
import { UnionFind } from './unionFind'

export function kruskal(graph: Graph) {
  const ids = graph.vertices.map(vertex => vertex.id).sort(lexical)
  const sets = new UnionFind(ids)
  const edges = graph.edges.map(edge => ({ ...edge, weight: effectiveWeight(graph, edge) }))
    .sort((a, b) => a.weight - b.weight || lexical(a.id, b.id))
  const selected: string[] = []
  const trace = createTrace(graph, () => ({ frontier: [], selectedEdges: selected, components: sets.groups(ids) }))
  const { emit, label, metrics } = trace
  let cost = 0
  emit('init', 'init', 'Ordene por peso e ID. Cada vértice começa em sua própria componente.')
  for (const { id, source, target, weight } of edges) {
    const active = { activeEdge: id }
    const name = `${label(source)}–${label(target)}`
    metrics.inspectedEdges++
    emit('inspect-edge', 'inspect', `Examine ${name}, de peso ${weight}, e compare as raízes dos extremos.`, active)
    if (!sets.union(source, target)) {
      emit('reject-edge', 'skip', `Descarte ${name}. Os extremos estão na mesma componente e a aresta fecharia um ciclo.`, active)
      continue
    }
    selected.push(id)
    cost += weight
    metrics.acceptedEdges++
    emit('accept-edge', 'accept', `Aceite ${name} e una suas componentes. O custo acumulado é ${cost}.`, active)
  }
  const components = sets.groups(ids)
  return trace.finish(components.length === 1 ? 'completed' : 'forest',
    `${components.length === 1 ? 'Árvore' : 'Floresta'} geradora mínima com ${selected.length} arestas e custo ${cost}.`,
    { components, selectedEdges: selected, cost })
}
