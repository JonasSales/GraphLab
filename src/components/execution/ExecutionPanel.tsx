import { useId, useState } from 'react'
import { Code2, Copy, ListTree, Pause, Play, RotateCcw, SkipBack, SkipForward, StepBack, StepForward } from 'lucide-react'
import { algorithms, pseudocode } from '../../content/pseudocode'
import { useLab } from '../../store/lab'
import type { Speed } from '../../store/lab'
import type { ExecutionFrame, ExecutionResult } from '../../types/execution'
import type { AlgorithmId, Graph } from '../../types/graph'
import { downloadText } from '../../utils/download'

export function Pseudocode({ algorithm, line }: { algorithm: AlgorithmId; line?: string }) {
  const [copyStatus, setCopyStatus] = useState('')
  const lines = pseudocode[algorithm]
  async function copy() {
    const text = lines.map(item => item.text).join('\n')
    try {
      await navigator.clipboard.writeText(text)
      setCopyStatus('Pseudocódigo copiado.')
    } catch {
      downloadText(`graphlab-${algorithm}.txt`, text, 'text/plain;charset=utf-8')
      setCopyStatus('Pseudocódigo baixado como texto.')
    }
  }
  return <section className="panel pseudocode-panel" aria-label="Pseudocódigo">
    <div className="panel-title"><h3><Code2 size={19} aria-hidden="true" /> Pseudocódigo</h3>
      <button type="button" className="icon-button" aria-label="Copiar pseudocódigo" onClick={() => void copy()}><Copy size={16} aria-hidden="true" /></button></div>
    <p role="status" className="sr-only">{copyStatus}</p>
    <ol className="code-list">{lines.map(item =>
      <li key={item.id} aria-current={line === item.id ? 'step' : undefined}><code>{item.text}</code></li>)}</ol>
  </section>
}

function formatNames(ids: readonly string[] | undefined, labels: Map<string, string>, separator = ' → ') {
  return ids?.length ? ids.map(id => labels.get(id) ?? id).join(separator) : '—'
}

export function StepState({ graph, algorithm, frame }: { graph: Graph; algorithm: AlgorithmId; frame?: ExecutionFrame }) {
  const labels = new Map(graph.vertices.map(vertex => [vertex.id, vertex.label]))
  const mst = algorithm === 'prim' || algorithm === 'kruskal'
  const frontierTitle = algorithm === 'prim' ? 'Arestas candidatas' : algorithms[algorithm].structure
  const edgeNames = (edges?: readonly string[]) => edges?.map(id => {
    const edge = graph.edges.find(edge => edge.id === id)
    return edge ? `${labels.get(edge.source)}${graph.directed ? ' → ' : ' – '}${labels.get(edge.target)}` : id
  }).join(', ') || '—'
  return <section className="panel state-panel" aria-label="Estado da execução">
    <div className="panel-title"><h3><ListTree size={18} aria-hidden="true" /> Estado da execução</h3></div>
    {!frame ? <p className="muted content-padding">Prepare a execução para acompanhar a estrutura de dados a cada etapa.</p> :
      <div className="content-padding">
        {algorithm !== 'kruskal' && <p className="state-line"><strong>{frontierTitle}</strong>
          <span>{algorithm === 'prim' ? edgeNames(frame.candidateEdges) : formatNames(frame.frontier, labels, ', ')}</span></p>}
        {algorithm !== 'kruskal' && <p className="state-line"><strong>{algorithm === 'dijkstra' ? 'Finalizados' : algorithm === 'prim' ? 'Incluídos' : 'Visitados'}</strong>
          <span>{formatNames(frame.visited, labels)}</span></p>}
        {frame.components && <p className="state-line"><strong>Componentes</strong><span>{frame.components.map(group => `{${formatNames(group, labels, ', ')}}`).join(' · ') || '—'}</span></p>}
        {frame.selectedEdges && <p className="state-line"><strong>{mst ? 'Arestas aceitas' : 'Arestas da árvore de busca'}</strong><span>{edgeNames(frame.selectedEdges)}</span></p>}
        {frame.predecessors && <div className="table-scroll" role="region" aria-label="Tabela de estado dos vértices" tabIndex={0}>
          <table><caption>Estado por vértice</caption><thead><tr><th scope="col">Vértice</th><th scope="col">Predecessor</th>
            {frame.distances && <th scope="col">{algorithm === 'bfs' ? 'Nível' : 'Distância'}</th>}</tr></thead>
            <tbody>{graph.vertices.map(vertex => {
              const pred = frame.predecessors?.[vertex.id]
              return <tr key={vertex.id} className={frame.activeVertex === vertex.id ? 'active-row' : ''}><th scope="row">{vertex.label}</th>
                <td>{pred === null || pred === undefined ? '—' : labels.get(pred)}</td>
                {frame.distances && <td>{frame.distances[vertex.id] ?? '∞'}</td>}</tr>
            })}</tbody></table>
        </div>}
        <details className="metrics"><summary>Métricas</summary><dl>
          {algorithm !== 'kruskal' && <div><dt>Vértices processados</dt><dd>{frame.metrics.visitedCount}</dd></div>}
          <div><dt>Arestas examinadas</dt><dd>{frame.metrics.inspectedEdges}</dd></div>
          {algorithm === 'dijkstra' && <div><dt>Distâncias reduzidas</dt><dd>{frame.metrics.relaxations}</dd></div>}
          {mst && <div><dt>Arestas aceitas</dt><dd>{frame.metrics.acceptedEdges}</dd></div>}
        </dl><p className="muted">{algorithm === 'kruskal' ? 'Cada aresta ordenada conta uma inspeção.' :
          'Cada entrada da lista de adjacência examinada conta uma inspeção. Uma ligação sem direção pode ser examinada nos dois sentidos.'}
          {algorithm === 'dijkstra' && ' Só conte uma relaxação quando a distância diminuir.'}</p></details>
      </div>}
  </section>
}

export function ResultView({ result, graph, algorithm }: { result: ExecutionResult; graph: Graph; algorithm: AlgorithmId }) {
  const labels = new Map(graph.vertices.map(vertex => [vertex.id, vertex.label]))
  const { summary } = result
  const mst = algorithm === 'prim' || algorithm === 'kruskal'
  return <section className="result-view" aria-label="Resultado final">
    <h3>{result.status === 'unreachable' ? 'Destino inalcançável' : result.status === 'forest' ? 'Floresta geradora mínima' : mst ? 'Árvore geradora mínima' : 'Resultado final'}</h3>
    {result.status === 'forest' && <p>O grafo é desconexo. Cada componente tem sua própria árvore, incluindo vértices isolados.</p>}
    {summary.path && <p><strong>Caminho</strong> {formatNames(summary.path, labels)}</p>}
    {summary.hops !== undefined && <p><strong>Arestas no caminho</strong> {summary.hops}</p>}
    {summary.cost !== undefined && <p><strong>Custo total</strong> {summary.cost}</p>}
    {summary.selectedEdges && <p><strong>Arestas selecionadas</strong> {summary.selectedEdges.length}</p>}
    {summary.visitOrder.length > 0 && <p><strong>Ordem de visita</strong> {formatNames(summary.visitOrder, labels)}</p>}
  </section>
}

export function PlaybackControls({ result, frame }: { result: ExecutionResult | null; frame?: ExecutionFrame }) {
  const uid = useId()
  const { index, speed, playback, setSpeed, play, pause, seek } = useLab()
  const last = (result?.frames.length ?? 1) - 1
  const playing = playback === 'playing'
  return <section className="playback" aria-label="Controles da execução">
    <div className="playback-heading"><h3>Reprodução</h3><span className="step-count">{result ? `Etapa ${index + 1} de ${last + 1}` : 'Aguardando execução'}</span></div>
    <div className="playback-actions">
      <button type="button" className="icon-button" disabled={!result || !index} aria-label="Ir ao início" onClick={() => seek(0)}><SkipBack aria-hidden="true" /></button>
      <button type="button" className="icon-button" disabled={!result || !index} aria-label="Etapa anterior" onClick={() => seek(index - 1)}><StepBack aria-hidden="true" /></button>
      <button type="button" className="button primary" disabled={!result} onClick={playing ? pause : play}>{playing ? <Pause size={17} aria-hidden="true" /> : index === last && result ? <RotateCcw size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
        {playing ? 'Pausar' : playback === 'finished' ? 'Reproduzir novamente' : 'Reproduzir'}</button>
      <button type="button" className="icon-button" disabled={!result || index === last} aria-label="Próxima etapa" onClick={() => seek(index + 1)}><StepForward aria-hidden="true" /></button>
      <button type="button" className="icon-button" disabled={!result || index === last} aria-label="Ir ao fim" onClick={() => seek(last)}><SkipForward aria-hidden="true" /></button>
      <label className="speed" htmlFor={`${uid}-speed`}><span className="sr-only">Velocidade</span><select id={`${uid}-speed`} value={speed} onChange={event => setSpeed(Number(event.target.value) as Speed)}>
        {[0.5, 1, 2, 4].map(value => <option value={value} key={value}>{String(value).replace('.', ',')}×</option>)}</select></label>
    </div>
    <label className="sr-only" htmlFor={`${uid}-step`}>Etapa da execução</label>
    <input id={`${uid}-step`} type="range" min={0} max={last} value={index} disabled={!result} aria-valuetext={`Etapa ${index + 1} de ${last + 1}`}
      onChange={event => seek(Number(event.target.value))} />
    <p className="frame-message">{frame?.message ?? 'Selecione um algoritmo e prepare a execução para percorrer suas etapas.'}</p>
    <div className="sr-only" role="status" aria-atomic="true">{playing ? 'Reprodução automática em andamento.' : frame?.message}</div>
  </section>
}
