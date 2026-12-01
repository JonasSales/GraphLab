import { useId } from 'react'
import type { Graph } from '../../types/graph'

export function GraphDiagram({ graph, highlighted = [], description }: { graph: Graph; highlighted?: string[]; description: string }) {
  const uid = useId()
  const vertices = new Map(graph.vertices.map(vertex => [vertex.id, vertex]))
  const xs = graph.vertices.map(vertex => vertex.position.x), ys = graph.vertices.map(vertex => vertex.position.y)
  const minX = Math.min(...xs) - 48, minY = Math.min(...ys) - 50
  const width = Math.max(...xs) - minX + 48, height = Math.max(...ys) - minY + 50
  const activeNodes = new Set(graph.edges.filter(edge => highlighted.includes(edge.id)).flatMap(edge => [edge.source, edge.target]))
  return <svg className="graph-diagram" role="img" aria-labelledby={`${uid}-title`} viewBox={`${minX} ${minY} ${width} ${height}`}>
    <title id={`${uid}-title`}>{description}</title>
    <defs><marker id={`${uid}-arrow`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="var(--demo-line)" /></marker></defs>
    {graph.edges.map(edge => {
      const from = vertices.get(edge.source)?.position, to = vertices.get(edge.target)?.position
      if (!from || !to) return null
      const active = highlighted.includes(edge.id)
      const dx = to.x - from.x, dy = to.y - from.y
      const length = Math.hypot(dx, dy) || 1
      const middleX = (from.x + to.x) / 2, middleY = (from.y + to.y) / 2
      return <g className={active ? 'diagram-edge active' : 'diagram-edge'} key={edge.id}>
        <line x1={from.x} y1={from.y} x2={to.x - (graph.directed ? dx / length * 26 : 0)} y2={to.y - (graph.directed ? dy / length * 26 : 0)}
          markerEnd={graph.directed ? `url(#${uid}-arrow)` : undefined} />
        {graph.weighted && <g transform={`translate(${middleX} ${middleY})`}><rect x="-15" y="-13" width="30" height="26" rx="7" /><text y="5">{edge.weight}</text></g>}
      </g>
    })}
    {graph.vertices.map((vertex, index) => <g className={activeNodes.has(vertex.id) ? 'diagram-node active' : 'diagram-node'} transform={`translate(${vertex.position.x} ${vertex.position.y})`} key={vertex.id}>
      {activeNodes.has(vertex.id) && (index === 0 || index === graph.vertices.length - 1) && <circle className="node-ring" r="33" />}
      <circle r="24" /><text y="6">{vertex.label}</text>
    </g>)}
  </svg>
}
