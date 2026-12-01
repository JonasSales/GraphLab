import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useLab } from '../../store/lab'
import { MAX_LABEL, nextLabel } from '../../graph/model'
import type { Edge, Graph, Validation, Vertex } from '../../types/graph'

type Report = (result: Validation<Graph>, message?: string) => boolean

export function VertexOptions({ vertices, exclude }: { vertices: Vertex[]; exclude?: string }) {
  return <>{vertices.filter(vertex => vertex.id !== exclude).map(vertex =>
    <option value={vertex.id} key={vertex.id}>{vertex.label}</option>)}</>
}

function VertexRow({ vertex, report }: { vertex: Vertex; report: Report }) {
  const [label, setLabel] = useState(vertex.label)
  const save = (event: FormEvent) => {
    event.preventDefault()
    report(useLab.getState().change(graph => ({ ...graph, vertices: graph.vertices.map(item => item.id === vertex.id ? { ...item, label } : item) })), 'Rótulo alterado.')
  }
  const remove = () => report(useLab.getState().change(graph => ({ ...graph,
    vertices: graph.vertices.filter(item => item.id !== vertex.id),
    edges: graph.edges.filter(edge => edge.source !== vertex.id && edge.target !== vertex.id),
  })), 'Vértice e arestas incidentes removidos.')
  return <li><form className="edit-row" onSubmit={save}>
    <input aria-label={`Rótulo de ${vertex.label}`} value={label} required maxLength={MAX_LABEL * 2} onChange={event => setLabel(event.target.value)} />
    <button type="submit" className="button subtle" disabled={label.trim() === vertex.label}>Salvar</button>
    <button type="button" className="icon-button danger" aria-label={`Remover vértice ${vertex.label}`} onClick={remove}><Trash2 size={16} aria-hidden="true" /></button>
  </form></li>
}

function EdgeRow({ edge, graph, report }: { edge: Edge; graph: Graph; report: Report }) {
  const [weight, setWeight] = useState(String(edge.weight))
  const label = (id: string) => graph.vertices.find(vertex => vertex.id === id)?.label
  const key = `${label(edge.source)} ${graph.directed ? '→' : '–'} ${label(edge.target)}`
  const available = graph.directed && !graph.edges.some(other => other.source === edge.target && other.target === edge.source)
  return <li><form className="edit-row" onSubmit={event => {
    event.preventDefault()
    report(useLab.getState().updateEdge(edge.id, { weight: Number(weight) }), 'Peso alterado.')
  }}>
    <span className="edge-name">{key}</span>
    {graph.weighted && <>
      <input type="number" min={-999} max={999} step={1} required aria-label={`Peso de ${key}`} value={weight} onChange={event => setWeight(event.target.value)} />
      <button type="submit" className="button subtle" disabled={Number(weight) === edge.weight}>Salvar</button>
    </>}
    {graph.directed && <button type="button" className="button subtle" disabled={!available} aria-label={`Inverter arco ${key}`}
      onClick={() => report(useLab.getState().updateEdge(edge.id, { source: edge.target, target: edge.source }), 'Sentido do arco invertido.')}>Inverter</button>}
    <button type="button" className="icon-button danger" aria-label={`Remover aresta ${key}`}
      onClick={() => report(useLab.getState().change(current => ({ ...current, edges: current.edges.filter(item => item.id !== edge.id) })), 'Aresta removida.')}><Trash2 size={16} aria-hidden="true" /></button>
  </form></li>
}

export function Editor({ graph, locked, report, errorId }: { graph: Graph; locked: boolean; report: Report; errorId?: string }) {
  const uid = useId()
  const [label, setLabel] = useState('')
  const [source, setSource] = useState('')
  const [target, setTarget] = useState('')
  const [weight, setWeight] = useState('1')
  const from = graph.vertices.some(vertex => vertex.id === source) ? source : graph.vertices[0]?.id ?? ''
  const to = graph.vertices.some(vertex => vertex.id === target && target !== from) ? target : graph.vertices.find(vertex => vertex.id !== from)?.id ?? ''
  return <div className="text-editor" aria-describedby={errorId}>
    <fieldset className="editor-section" disabled={locked}>
      <legend>Vértices</legend>
      <form className="inline-form" onSubmit={event => {
        event.preventDefault()
        if (report(useLab.getState().addVertex(label.trim() || undefined), 'Vértice adicionado.')) setLabel('')
      }}>
        <label htmlFor={`${uid}-label`}>Rótulo do novo vértice</label>
        <div className="form-line"><input id={`${uid}-label`} maxLength={MAX_LABEL * 2} value={label}
          onChange={event => setLabel(event.target.value)} placeholder={nextLabel(graph.vertices)} />
          <button className="button subtle" type="submit"><Plus size={17} aria-hidden="true" /> Adicionar vértice</button></div>
      </form>
      {graph.vertices.length ? <ul className="edit-list">{graph.vertices.map(vertex =>
        <VertexRow key={`${vertex.id}:${vertex.label}`} vertex={vertex} report={report} />)}</ul> : <p className="muted">Grafo sem vértices.</p>}
    </fieldset>
    <fieldset className="editor-section" disabled={locked}>
      <legend>Arestas</legend>
      {graph.vertices.length >= 2 ? <form className="edge-form" onSubmit={event => {
        event.preventDefault()
        report(useLab.getState().addEdge(from, to, graph.weighted ? Number(weight) : 1), 'Aresta adicionada.')
      }}>
        <label>De <select aria-label="Vértice inicial da aresta" value={from} onChange={event => setSource(event.target.value)}><VertexOptions vertices={graph.vertices} /></select></label>
        <label>Para <select aria-label="Vértice final da aresta" value={to} onChange={event => setTarget(event.target.value)}><VertexOptions vertices={graph.vertices} exclude={from} /></select></label>
        {graph.weighted && <label>Peso <input type="number" required min={-999} max={999} step={1} value={weight} onChange={event => setWeight(event.target.value)} /></label>}
        <button type="submit" className="button subtle"><Plus size={17} aria-hidden="true" /> Adicionar aresta</button>
      </form> : <p className="muted">Adicione dois vértices para criar uma ligação.</p>}
      {graph.edges.length ? <ul className="edit-list">{graph.edges.map(edge =>
        <EdgeRow key={`${edge.id}:${edge.weight}`} edge={edge} graph={graph} report={report} />)}</ul> : <p className="muted">Grafo sem arestas.</p>}
    </fieldset>
  </div>
}
