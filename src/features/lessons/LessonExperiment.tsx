import { useId, useState } from 'react'
import { FlaskConical } from 'lucide-react'
import { runAlgorithm } from '../../algorithms'
import { GraphDiagram } from '../../components/graph/GraphDiagram'
import { Representations } from '../../components/graph/Representations'
import { convertDirection, validWeight } from '../../graph/model'
import { useLoadLaboratory } from '../../hooks/useLoadLaboratory'
import type { AlgorithmId, ExecutionOptions, Graph } from '../../types/graph'

export function LessonExperiment({ initial, algorithm, source, target }: ExecutionOptions & { initial: Graph; algorithm?: AlgorithmId }) {
  const uid = useId()
  const [graph, setGraph] = useState(initial)
  const [edgeId, setEdgeId] = useState(graph.edges[0]?.id)
  const [display, setDisplay] = useState<'list' | 'matrix'>('list')
  const [showRun, setShowRun] = useState(false)
  const load = useLoadLaboratory()
  const edge = graph.edges.find(item => item.id === edgeId)
  const result = showRun && algorithm ? runAlgorithm(algorithm, graph, { source, target }) : undefined
  const summary = result?.ok ? result.value.summary : undefined
  const readouts = summary && [
    summary.path && `Caminho ${summary.path.join(' → ')}.`,
    summary.hops !== undefined && `${summary.hops} aresta(s) no caminho.`,
    summary.cost !== undefined && `Custo total ${summary.cost}.`,
    summary.visitOrder.length > 0 && `Ordem de visita ${summary.visitOrder.join(' → ')}.`,
  ].filter(Boolean).join(' ')
  return <div className="lesson-experiment panel">
    <div className="teaching-diagram">
      <GraphDiagram graph={graph} highlighted={[...(summary?.pathEdges ?? summary?.selectedEdges ?? [])]} description="Exemplo manipulável. A representação textual aparece nos controles abaixo." />
    </div>
    <div className="lesson-interactions">
      <div className="experiment-fields">
        <label className="check-line"><input type="checkbox" checked={graph.directed} onChange={event => {
          const next = convertDirection(graph, event.target.checked)
          if (next.ok) { setGraph(next.value); setShowRun(false) }
        }} /> Direcionado</label>
        <label className="check-line"><input type="checkbox" checked={graph.weighted} onChange={event => {
          setGraph({ ...graph, weighted: event.target.checked }); setShowRun(false)
        }} /> Ponderado</label>
        {graph.weighted && edge && <div className="form-line">
          <label htmlFor={`${uid}-edge`}>Aresta <select id={`${uid}-edge`} value={edgeId} onChange={event => setEdgeId(event.target.value)}>
            {graph.edges.map(item => <option key={item.id} value={item.id}>{item.source} {graph.directed ? '→' : '–'} {item.target}</option>)}
          </select></label>
          <label htmlFor={`${uid}-weight`}>Peso <input id={`${uid}-weight`} type="number" min={-999} max={999} step={1} key={edge.id} defaultValue={edge.weight} onBlur={event => {
            if (!validWeight(event.currentTarget.valueAsNumber)) event.currentTarget.value = String(edge.weight)
          }} onChange={event => {
            const weight = event.currentTarget.valueAsNumber
            if (validWeight(weight)) {
              setGraph({ ...graph, edges: graph.edges.map(item => item.id === edgeId ? { ...item, weight } : item) })
              setShowRun(false)
            }
          }} /></label>
        </div>}
      </div>
      <div className="button-row">
        {algorithm && <button type="button" className="button subtle" onClick={() => setShowRun(true)}>Calcular resultado</button>}
        <button type="button" className="button primary" onClick={() => load(graph, algorithm, { source: source ?? (algorithm === 'kruskal' ? undefined : graph.vertices[0]?.id), target })}>
          <FlaskConical size={17} aria-hidden="true" /> Abrir exemplo no laboratório</button>
      </div>
      {(result || readouts) && <p role="status" className="notice">{result?.ok ? (result.value.status === 'unreachable' ? 'Destino inalcançável.' : readouts) : result?.error}</p>}
      <details><summary>Consultar representação textual</summary>
        <label>Representação <select value={display} onChange={event => setDisplay(event.target.value === 'matrix' ? 'matrix' : 'list')}>
          <option value="list">Lista de adjacência</option><option value="matrix">Matriz de adjacência</option>
        </select></label>
        <Representations graph={graph} mode={display} />
      </details>
    </div>
  </div>
}
