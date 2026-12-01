import { adjacency, adjacencyMatrix, graphStats } from '../../graph/adjacency'
import type { Graph } from '../../types/graph'

export function Representations({ graph, mode }: { graph: Graph; mode: 'list' | 'matrix' }) {
  if (!graph.vertices.length) return <p className="content-padding muted">Adicione vértices para consultar esta representação.</p>
  const neighbors = adjacency(graph)
  const stats = graphStats(graph)
  const matrix = adjacencyMatrix(graph)
  const labels = new Map(graph.vertices.map(vertex => [vertex.id, vertex.label]))
  return <div className="content-padding">
    <p className="muted"><strong>|V|</strong> {graph.vertices.length} · <strong>|E|</strong> {graph.edges.length} · <strong>Densidade</strong> {stats.density === null ? '—' : stats.density.toLocaleString('pt-BR', { style: 'percent', maximumFractionDigits: 1 })}</p>
    {mode === 'list' ? <div className="table-scroll" role="region" aria-label="Tabela da lista de adjacência" tabIndex={0}>
      <table><caption>Lista de adjacência{graph.directed ? ' de saída' : ''}</caption>
        <thead><tr><th scope="col">Vértice</th><th scope="col">Vizinhos</th>{graph.directed ? <><th scope="col">Entrada</th><th scope="col">Saída</th></> : <th scope="col">Grau</th>}</tr></thead>
        <tbody>{stats.degrees.map(({ vertex, incoming, outgoing }) =>
          <tr key={vertex.id}><th scope="row">{vertex.label}</th><td>{neighbors.get(vertex.id)?.map(({ vertex: id, weight }) => `${labels.get(id)}${graph.weighted ? ` (${weight})` : ''}`).join(', ') || '—'}</td>
            {graph.directed && <td>{incoming}</td>}<td>{outgoing}</td></tr>)}</tbody>
      </table>
    </div> : <div className="table-scroll" role="region" aria-label="Tabela da matriz de adjacência" tabIndex={0}>
      <table><caption>Matriz de adjacência (linha: origem; coluna: destino)</caption>
        <thead><tr><th scope="col">De / Para</th>{graph.vertices.map(vertex => <th scope="col" key={vertex.id}>{vertex.label}</th>)}</tr></thead>
        <tbody>{matrix.map((row, index) => <tr key={graph.vertices[index].id}><th scope="row">{graph.vertices[index].label}</th>{row.map((weight, col) => <td key={graph.vertices[col].id}>{weight ?? '—'}</td>)}</tr>)}</tbody>
      </table>
    </div>}
  </div>
}
