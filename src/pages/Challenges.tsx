import { useState } from 'react'
import { Check, FlaskConical, Target } from 'lucide-react'
import { GraphDiagram } from '../components/graph/GraphDiagram'
import { challengeGraph, challenges, checkChallenge } from '../content/challenges'
import type { Submission } from '../content/challenges'
import { useLoadLaboratory } from '../hooks/useLoadLaboratory'
import { usePreferences } from '../store/preferences'

export function Challenges() {
  const progress = usePreferences(state => state.progress.challenges)
  const count = challenges.filter(challenge => progress.includes(challenge.id)).length
  return <div className="page">
    <header className="page-heading"><p className="eyebrow"><Target size={17} aria-hidden="true" /> Prática guiada</p>
      <h1>Desafios</h1><p>Faça uma previsão, teste sua estratégia e use o feedback para revisar a solução.</p></header>
    <div className="progress-strip"><label htmlFor="challenges-progress">Seu progresso</label><progress id="challenges-progress" max={challenges.length} value={count} />
      <span>{count} de {challenges.length} desafios concluídos</span></div>
    <div className="challenge-grid">{challenges.map(challenge => <ChallengeCard key={challenge.id} challenge={challenge} done={progress.includes(challenge.id)} />)}</div>
  </div>
}

function ChallengeCard({ challenge, done }: { challenge: typeof challenges[number]; done: boolean }) {
  return <section className="panel challenge-card">
    <details>
      <summary><h2 className="challenge-header"><span><span className="eyebrow">{challenge.category}</span><span>{challenge.title}</span></span>
        {done && <span className="complete"><Check size={15} aria-hidden="true" /> Concluído</span>}</h2></summary>
      <ChallengeForm challenge={challenge} />
    </details>
  </section>
}

function ChallengeForm({ challenge }: { challenge: typeof challenges[number] }) {
  const [alternate, setAlternate] = useState(false)
  const [feedback, setFeedback] = useState<ReturnType<typeof checkChallenge>>()
  const complete = usePreferences(state => state.complete)
  const load = useLoadLaboratory()
  const { id } = challenge
  const graph = challengeGraph(id, alternate)
  const edgeText = graph.edges.map(edge => `${edge.source} ${graph.directed ? '→' : '–'} ${edge.target}${graph.weighted ? ` (peso ${edge.weight})` : ''}`).join(', ')
  return <div className="challenge-body">
    <p><strong>Objetivo</strong> {challenge.objective}</p>
    <p>{challenge.prompt}</p>
    <div className="teaching-diagram"><GraphDiagram graph={graph} description={`Vértices ${graph.vertices.map(vertex => vertex.label).join(', ')}. Arestas: ${edgeText}.`} /></div>
    <details className="challenge-details"><summary>Ver ligações como texto</summary><p>{edgeText}.</p></details>
    {id === 'ruas' && <label className="check-line"><input type="checkbox" checked={alternate} onChange={event => { setAlternate(event.target.checked); setFeedback(undefined) }} /> Inverter B → D</label>}
    {id === 'logistica' && <label>Pesos no diagrama <select value={alternate ? 'price' : 'distance'} onChange={event => setAlternate(event.target.value === 'price')}>
      <option value="distance">Distância</option><option value="price">Custo de operação</option>
    </select></label>}
    <details className="challenge-details"><summary>Ver dica</summary><p>{challenge.hint}</p></details>
    <form className="challenge-form" onSubmit={event => {
      event.preventDefault()
      const values = new FormData(event.currentTarget)
      const get = (name: keyof Submission) => values.get(name)?.toString()
      const submitted = checkChallenge(id, {
        cost: get('cost'), path: get('path'), rationale: get('rationale'), order: get('order'), hops: get('hops'), destination: get('destination'),
        edges: values.getAll('edges').map(value => value.toString()), alternateCost: get('alternateCost'),
      }, alternate)
      setFeedback(submitted)
      if (submitted.correct) complete('challenges', id)
    }} onReset={() => { setAlternate(false); setFeedback(undefined) }}>
      {id === 'entrega' && <>
        <label>Menor custo <input name="cost" required type="number" step={1} /></label>
        <label>Rota de A a F <input name="path" required placeholder="A, …, F" /></label>
        <label>Por que mais arestas podem custar menos? <select name="rationale" defaultValue="" required>
          <option value="" disabled>Selecione uma explicação</option>
          <option value="soma">A soma dos pesos dessas arestas pode ser menor.</option>
          <option value="ultima">O custo depende apenas do peso da última aresta.</option>
          <option value="ordem">A rota fica mais barata se visitar vértices em ordem alfabética.</option>
        </select></label>
      </>}
      {id === 'labirinto' && <>
        <label>Saltos da BFS <input name="hops" required type="number" min={0} step={1} /></label>
        <label>Ordem de visita da DFS <input name="order" required placeholder="A, …" /></label>
      </>}
      {id === 'rede' && <fieldset><legend>Ligações da árvore</legend><div className="edge-choices">{graph.edges.map(edge =>
        <label className="check-line" key={edge.id}><input type="checkbox" name="edges" value={edge.id} /> {edge.source}–{edge.target} (peso {edge.weight})</label>)}</div></fieldset>}
      {id === 'ruas' && <label>Destino que se torna inalcançável <select name="destination" defaultValue="" required>
        <option value="" disabled>Selecione</option>{graph.vertices.filter(vertex => vertex.id !== 'A').map(vertex => <option key={vertex.id}>{vertex.label}</option>)}</select></label>}
      {id === 'logistica' && <>
        <label>Menor valor por distância <input name="cost" required type="number" step={1} /></label>
        <label>Menor valor por custo de operação <input name="alternateCost" required type="number" step={1} /></label>
      </>}
      <div className="button-row"><button type="submit" className="button primary">Verificar resposta</button>
        <button type="reset" className="button subtle">Reiniciar</button></div>
      {feedback && <p className={feedback.correct ? 'feedback correct' : 'feedback'} role="status">
        <strong>{feedback.correct ? 'Resposta correta. ' : 'Revise a resposta. '}</strong>{feedback.text}</p>}
    </form>
    <button type="button" className="button secondary" onClick={() => load(graph, challenge.algorithm,
      { source: 'A', target: id === 'logistica' ? 'B' : id === 'rede' ? undefined : id === 'ruas' ? 'D' : 'F' })}>
      <FlaskConical size={17} aria-hidden="true" /> Abrir grafo no laboratório</button>
  </div>
}
