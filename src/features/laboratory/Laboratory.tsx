import { useEffect, useId, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Braces, CirclePlus, Download, GitBranch, List, Play, RotateCcw, Table2, Upload } from 'lucide-react'
import { executionIssue } from '../../algorithms'
import { GraphCanvas } from '../../components/graph/GraphCanvas'
import { Editor, VertexOptions } from '../../components/graph/Editor'
import { Representations } from '../../components/graph/Representations'
import { PlaybackControls, Pseudocode, ResultView, StepState } from '../../components/execution/ExecutionPanel'
import { algorithms } from '../../content/pseudocode'
import { examples } from '../../graph/examples'
import type { ExampleId } from '../../graph/examples'
import { convertDirection, emptyGraph, importGraph, MAX_FILE_BYTES, serializeGraph, undirectedGroups } from '../../graph/model'
import { usePlayback } from '../../hooks/usePlayback'
import { useLab } from '../../store/lab'
import type { AlgorithmId, Edge, Graph, Validation } from '../../types/graph'
import { downloadText } from '../../utils/download'

const legend = [['idle', 'Não visitado'], ['frontier', 'Fronteira'], ['active', 'Atual'], ['visited', 'Visitado / incluído'], ['solution', 'Solução']]
const views = [{ id: 'editor', label: 'Editor textual', icon: Braces }, { id: 'list', label: 'Lista de adjacência', icon: List }, { id: 'matrix', label: 'Matriz de adjacência', icon: Table2 }] as const

function DirectionConflict({ groups, graph, onSubmit, cancel }: { groups: Edge[][]; graph: Graph; onSubmit: (choices: Record<string, string>) => boolean; cancel: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const node = dialog.current
    if (node && !node.open) node.showModal()
  }, [])
  const label = (id: string) => graph.vertices.find(vertex => vertex.id === id)?.label
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const choices = Object.fromEntries(new FormData(event.currentTarget).entries()) as Record<string, string>
    if (onSubmit(choices)) dialog.current?.close()
  }
  return <dialog ref={dialog} onClose={cancel} aria-labelledby="conflict-title">
    <form onSubmit={submit} className="dialog-body">
      <h2 id="conflict-title">Arcos com pesos diferentes</h2>
      <p>Escolha qual peso manter em cada par ao retirar a direção. Arcos opostos de mesmo peso passam a ser uma única aresta.</p>
      {groups.map(([edge, opposite]) => <label key={edge.id}>{label(edge.source)} e {label(edge.target)}
        <select name={edge.id} defaultValue="" required>
          <option value="" disabled>Selecione um peso</option>
          {[edge, opposite].map(item => <option key={item.id} value={item.id}>{label(item.source)} → {label(item.target)} · peso {item.weight}</option>)}
        </select>
      </label>)}
      <div className="button-row">
        <button type="button" className="button subtle" onClick={() => dialog.current?.close()}>Cancelar</button>
        <button type="submit" className="button primary">Converter grafo</button>
      </div>
    </form>
  </dialog>
}

export function Laboratory() {
  const lab = useLab()
  usePlayback()
  const { graph, algorithm, options, result, index, playback } = lab
  const uid = useId()
  const [error, setError] = useState<{ text: string; editor: boolean }>()
  const [message, setMessage] = useState('')
  const [addMode, setAddMode] = useState(false)
  const [view, setView] = useState<(typeof views)[number]['id']>('editor')
  const [conflict, setConflict] = useState<Edge[][]>([])
  const fileInput = useRef<HTMLInputElement>(null)
  const locked = playback === 'playing'
  const frame = result?.frames[index]
  const issue = executionIssue(algorithm, graph, options)
  const activeAlgorithm = algorithms[algorithm]
  const graphExists = graph.vertices.length > 0 || graph.edges.length > 0
  const otherMode = algorithm === 'prim' || algorithm === 'kruskal'
  const report = (edit: Validation<Graph>, text = 'Grafo atualizado.', editor = false) => {
    setError(edit.ok ? undefined : { text: edit.error, editor })
    setMessage(edit.ok ? text : '')
    return edit.ok
  }
  const replace = (next: Graph, text: string) => {
    if (!graphExists || window.confirm('Substituir o grafo atual? Exporte o JSON primeiro se quiser guardar uma cópia.')) {
      report(lab.change(() => next, true), text)
      setAddMode(false)
    }
  }
  const toggleDirection = (directed: boolean) => {
    if (!directed) {
      const groups = undirectedGroups(graph)
      const pairs = groups.filter(([first, second]) => second && first.weight !== second.weight)
      if (pairs.length) { setConflict(pairs); return }
      if (groups.some(group => group.length > 1) && !window.confirm('Arcos opostos de mesmo peso passarão a ser uma única aresta. Converter?')) return
    }
    const conversion = convertDirection(graph, directed)
    report(conversion.ok ? lab.change(() => conversion.value) : conversion)
  }
  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) return
    if (file.size > MAX_FILE_BYTES) { report({ ok: false, error: 'O arquivo JSON deve ter até 256 KiB.' }); return }
    try {
      const parsed = importGraph(await file.text())
      if (!parsed.ok) { report(parsed); return }
      const current = useLab.getState()
      if (current.graph.vertices.length && !window.confirm('Substituir o grafo atual pelo arquivo escolhido?')) return
      report(current.change(() => parsed.value, true), 'Grafo importado.')
      setAddMode(false)
    } catch { report({ ok: false, error: 'Não foi possível ler o arquivo.' }) }
  }
  const download = () => {
    downloadText('graphlab-grafo.json', serializeGraph(graph))
    setMessage('Arquivo JSON exportado.')
  }
  return <div className="page page-wide lab-page">
    <header className="page-heading lab-heading">
      <div><p className="eyebrow"><GitBranch size={17} aria-hidden="true" /> Espaço de experimentação</p>
        <h1>Laboratório de grafos</h1><p>Construa o grafo, escolha um algoritmo e acompanhe cada decisão.</p></div>
      <div className="button-row">
        <input type="file" accept=".json,application/json" ref={fileInput} hidden aria-label="Arquivo JSON do grafo" onChange={event => void upload(event)} />
        <button type="button" className="button subtle" disabled={locked} onClick={() => fileInput.current?.click()}><Upload size={17} aria-hidden="true" /> Importar JSON</button>
        <button type="button" className="button subtle" onClick={download}><Download size={17} aria-hidden="true" /> Exportar JSON</button>
      </div>
    </header>
    <div className="lab-grid">
      <section className="panel configuration" aria-label="Configurar algoritmo">
        <div className="panel-title"><h2>Configurar execução</h2></div>
        <fieldset disabled={locked} className="control-fields">
          <legend className="sr-only">Parâmetros da execução</legend>
          <label>Algoritmo <select aria-label="Algoritmo" value={algorithm} onChange={event => lab.setParameters(event.target.value as AlgorithmId)}>
            {Object.entries(algorithms).map(([key, item]) => <option key={key} value={key}>{item.name} · {item.fullName}</option>)}</select></label>
          <p className="muted algorithm-description">{activeAlgorithm.description}</p>
          {algorithm !== 'kruskal' && <label>Origem {algorithm === 'prim' && '(opcional)'}
            <select aria-label="Origem" value={options.source ?? ''} onChange={event => lab.setParameters(algorithm, { ...options, source: event.target.value || undefined })}>
              <option value="">{algorithm === 'prim' ? 'Menor ID' : 'Selecione a origem'}</option><VertexOptions vertices={graph.vertices} />
            </select></label>}
          {!otherMode && <label>Destino (opcional)
            <select aria-label="Destino (opcional)" value={options.target ?? ''} onChange={event => lab.setParameters(algorithm, { ...options, target: event.target.value || undefined })}>
              <option value="">Sem destino</option><VertexOptions vertices={graph.vertices} />
            </select></label>}
          {(algorithm === 'bfs' || algorithm === 'dfs') && graph.weighted && <p className="notice">Os pesos são ignorados nesta busca. As distâncias usam saltos.</p>}
          {issue && <p className="notice" id={`${uid}-issue`}>{issue}</p>}
          <button type="button" className="button primary" disabled={Boolean(issue)} aria-describedby={issue ? `${uid}-issue` : undefined} onClick={() => {
            const execution = lab.prepare()
            if (!execution.ok) setError({ text: execution.error, editor: false })
            else setError(undefined)
          }}><Play size={16} aria-hidden="true" /> Preparar execução</button>
        </fieldset>
      </section>
      <div className="lab-main">
        <section className="panel canvas-panel" aria-label="Construção do grafo">
          <div className="panel-title canvas-title"><div><h2>Grafo</h2><p>{graph.vertices.length} vértices · {graph.edges.length} arestas</p></div>
            <button type="button" className="button subtle" aria-pressed={addMode && !locked} disabled={locked} onClick={() => setAddMode(value => !value)}>
              <CirclePlus size={18} aria-hidden="true" /> Adicionar no canvas</button>
          </div>
          <div className="graph-toolbar">
            <label><input type="checkbox" checked={graph.directed} disabled={locked} onChange={event => toggleDirection(event.target.checked)} /> Direcionado</label>
            <label><input type="checkbox" checked={graph.weighted} disabled={locked} onChange={event => report(lab.change(current => ({ ...current, weighted: event.target.checked })))} /> Ponderado</label>
            <label className="example-select"><span className="sr-only">Carregar exemplo</span><select value="" disabled={locked} onChange={event => {
              const example = examples[event.target.value as ExampleId]
              if (example) replace(example.create(), `Exemplo “${example.name}” carregado.`)
            }}><option value="">Carregar exemplo</option>{Object.entries(examples).map(([key, entry]) => <option value={key} key={key}>{entry.name}</option>)}</select></label>
            <button type="button" className="icon-button" disabled={locked || !graphExists} aria-label="Limpar grafo" onClick={() => replace(emptyGraph(), 'Grafo limpo.')}><RotateCcw size={18} aria-hidden="true" /></button>
          </div>
          {error && !error.editor && <p className="notice error" role="alert">{error.text}</p>}
          <p role="status" className="sr-only">{message}</p>
          <GraphCanvas graph={graph} frame={frame} locked={locked} addMode={addMode} report={report} />
          <ul className="graph-legend" aria-label="Legenda do grafo">{legend.map(([status, label]) =>
            <li key={status}><span className={`legend-dot state-${status}`} />{label}</li>)}</ul>
          <PlaybackControls result={result} frame={frame} />
          {result && frame?.kind === 'finish' && <ResultView result={result} graph={graph} algorithm={algorithm} />}
        </section>
        <section className="panel representations" aria-label="Editor textual e representações">
          <div className="view-selector" role="group" aria-label="Formato do grafo">{views.map(({ id, label, icon: Icon }) =>
            <button type="button" className="button tab" aria-pressed={id === view} onClick={() => setView(id)} key={id}><Icon size={17} aria-hidden="true" /> {label}</button>)}</div>
          {view === 'editor' ? <>
            {error?.editor && <p className="notice error editor-error" id={`${uid}-error`} role="alert">{error.text}</p>}
            <Editor key={lab.graphRevision} graph={graph} locked={locked} report={(result, text) => report(result, text, true)}
              errorId={error?.editor ? `${uid}-error` : undefined} />
          </> : <Representations graph={graph} mode={view} />}
        </section>
      </div>
      <aside className="lab-aside" aria-label="Algoritmo e passos">
        <Pseudocode key={algorithm} algorithm={algorithm} line={frame?.codeLineId} />
        <StepState graph={graph} algorithm={algorithm} frame={frame} />
      </aside>
    </div>
    {conflict.length > 0 && <DirectionConflict groups={conflict} graph={graph} cancel={() => setConflict([])} onSubmit={choices => {
      const checked = convertDirection(graph, false, choices)
      return report(checked.ok ? lab.change(() => checked.value) : checked, 'Grafo convertido para não direcionado.')
    }} />}
  </div>
}
