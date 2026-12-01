import { runAlgorithm } from '../algorithms'
import { adjacency } from '../graph/adjacency'
import { examples } from '../graph/examples'
import { effectiveWeight, edgeKey } from '../graph/model'
import type { AlgorithmId, Graph } from '../types/graph'

export type ChallengeId = 'entrega' | 'labirinto' | 'rede' | 'ruas' | 'logistica'
export const challenges: { id: ChallengeId; title: string; category: string; objective: string; prompt: string; hint: string; algorithm: AlgorithmId }[] = [
  { id: 'entrega', title: 'Rota de entrega', category: 'Dijkstra', objective: 'Validar o caminho e seu custo total.',
    prompt: 'Preveja o menor custo de A até F e escreva uma rota com esse custo. Explique por que uma rota com mais arestas pode custar menos.',
    hint: 'Compare o custo de entrar em F por D e por E. Na aula de Dijkstra, altere o peso E–F para ver outra rota.',
    algorithm: 'dijkstra' },
  { id: 'labirinto', title: 'Labirinto', category: 'BFS e DFS', objective: 'Comparar saltos com ordem de exploração.',
    prompt: 'Começando em A, quantos saltos a BFS usa para chegar a F? Na DFS, escreva a ordem completa de visita, com vizinhos ordenados pelo ID.',
    hint: 'A BFS expande por níveis. A DFS entra no ramo de B antes de examinar C a partir de A.',
    algorithm: 'bfs' },
  { id: 'rede', title: 'Rede de computadores', category: 'Prim e Kruskal', objective: 'Construir uma rede conexa com custo mínimo.',
    prompt: 'Selecione as ligações que conectam todos os computadores com o menor custo. Depois compare a sua solução com Prim e Kruskal no laboratório.',
    hint: 'Os cinco computadores têm ligações de peso 1 que formam um ciclo. Alguma dessas ligações pode ficar de fora.',
    algorithm: 'prim' },
  { id: 'ruas', title: 'Ruas de mão única', category: 'Grafos direcionados', objective: 'Prever o efeito da direção de uma aresta.',
    prompt: 'Inverta B → D no grafo. A partir de A, qual destino deixa de ser alcançável?',
    hint: 'Uma seta só pode ser percorrida no sentido que ela aponta. Observe se ainda existe uma entrada em D.',
    algorithm: 'bfs' },
  { id: 'logistica', title: 'Logística', category: 'Modelagem de pesos', objective: 'Comparar resultados quando muda a interpretação dos pesos.',
    prompt: 'Informe o menor custo de A até B em cada cenário. O modelo representa uma única viagem simplificada, sem frota, capacidade ou múltiplas entregas.',
    hint: 'Compare o caminho direto com a soma dos pesos por C em cada cenário.',
    algorithm: 'dijkstra' },
]

export function challengeGraph(challenge: ChallengeId, alternate = false): Graph {
  const graph = examples[challenge === 'logistica' ? 'saltos' : challenge].create()
  if (challenge === 'ruas' && alternate) return { ...graph, edges: graph.edges.map(edge =>
    edge.id === 'B-D' ? { ...edge, source: 'D', target: 'B' } : edge) }
  if (challenge === 'logistica' && alternate) return { ...graph, edges: graph.edges.map(edge =>
    edge.id === 'A-B' ? { ...edge, weight: 3 } : { ...edge, weight: 4 }) }
  return graph
}

export type Submission = { cost?: string; path?: string; rationale?: string; order?: string; hops?: string; destination?: string; edges: string[]; alternateCost?: string }
type Feedback = { correct: boolean; text: string }
const answer = (correct: boolean, text: string): Feedback => ({ correct, text })
const tokens = (text = '') => text.toUpperCase().trim().split(/[\s,;→>–-]+/).filter(Boolean)
const integer = (text?: string) => text?.trim() && /^[+-]?\d+$/.test(text.trim()) && Number.isSafeInteger(Number(text)) ? Number(text) : null

export function checkChallenge(id: ChallengeId, submission: Submission, alternate = false): Feedback {
  const graph = challengeGraph(id, alternate && id === 'ruas')
  if (id === 'entrega') {
    const optimum = runAlgorithm('dijkstra', graph, { source: 'A', target: 'F' })
    const path = tokens(submission.path)
    const reportedCost = integer(submission.cost)
    if (reportedCost === null) return answer(false, 'Informe o custo como um número inteiro.')
    if (path[0] !== 'A' || path.at(-1) !== 'F') return answer(false, 'A rota deve começar em A e terminar em F.')
    const links = new Map(graph.edges.map(edge => [edgeKey(edge.source, edge.target, graph.directed), effectiveWeight(graph, edge)]))
    let cost = 0
    for (let index = 1; index < path.length; index++) {
      const weight = links.get(edgeKey(path[index - 1], path[index], graph.directed))
      if (weight === undefined) return answer(false, `O salto ${path[index - 1]} → ${path[index]} não possui aresta.`)
      cost += weight
    }
    if (cost !== reportedCost) return answer(false, `A soma dos pesos da rota informada é ${cost}. Compare com o custo que você escreveu.`)
    if (!optimum.ok || optimum.value.summary.cost !== cost) {
      return answer(false, 'A rota existe, mas outra combinação de pesos custa menos. Compare os predecessores de F no laboratório.')
    }
    if (submission.rationale !== 'soma') {
      return answer(false, `Sua rota tem custo mínimo ${cost}. Na explicação, compare a soma dos pesos com a quantidade de arestas.`)
    }
    return answer(true, `A rota é válida e soma ${cost}, o menor custo. Uma rota com mais arestas pode custar menos quando a soma de seus pesos é menor.`)
  }
  if (id === 'labirinto') {
    const options = { source: 'A', target: 'F' }
    const breadth = runAlgorithm('bfs', graph, options)
    const depth = runAlgorithm('dfs', graph, options)
    const hops = integer(submission.hops)
    if (hops === null) return answer(false, 'Informe o número de saltos como um inteiro.')
    if (!breadth.ok || !depth.ok) return answer(false, 'Não foi possível avaliar o cenário.')
    if (hops !== breadth.value.summary.hops) return answer(false, 'Compare o nível em que F entra na fila com o número informado.')
    if (tokens(submission.order).join(',') !== depth.value.summary.visitOrder.join(',')) {
      return answer(false, 'Os saltos estão corretos. Na DFS, prossiga pelo primeiro vizinho não visitado de cada frame antes de retornar.')
    }
    const breadthOrder = breadth.value.summary.visitOrder.join(' → ')
    const depthOrder = depth.value.summary.visitOrder.join(' → ')
    return answer(true, `BFS visita ${breadthOrder} e alcança F em ${hops} saltos. DFS visita ${depthOrder} e alcança F em ${depth.value.summary.hops} saltos pelo ramo de B.`)
  }
  if (id === 'rede') {
    const chosen = graph.edges.filter(edge => submission.edges.includes(edge.id))
    if (chosen.length !== new Set(submission.edges).size) return answer(false, 'Selecione somente ligações do grafo apresentado.')
    if (chosen.length !== graph.vertices.length - 1) return answer(false, `Uma árvore com ${graph.vertices.length} vértices tem ${graph.vertices.length - 1} arestas.`)
    const neighbors = adjacency({ ...graph, edges: chosen })
    const visited = new Set<string>()
    function explore(id: string, parent?: string): boolean {
      visited.add(id)
      for (const { vertex } of neighbors.get(id) ?? []) {
        if (vertex !== parent && (visited.has(vertex) || explore(vertex, id))) return true
      }
      return false
    }
    let cycle = false
    let groups = 0
    for (const { id } of graph.vertices) if (!visited.has(id)) {
      groups++
      if (explore(id)) { cycle = true; break }
    }
    if (cycle || groups !== 1) return answer(false, 'As ligações escolhidas deixam componentes separadas ou formam um ciclo. Uma árvore deve ligar todos sem ciclos.')
    const cost = chosen.reduce((sum, edge) => sum + effectiveWeight(graph, edge), 0)
    const optimum = runAlgorithm('kruskal', graph)
    return optimum.ok && cost === optimum.value.summary.cost
      ? answer(true, `Sua árvore liga todos sem ciclos e tem custo mínimo ${cost}. Outras escolhas com o mesmo custo também são válidas.`)
      : answer(false, `Você criou uma árvore de custo ${cost}. Procure substituir uma ligação mais cara sem perder a conectividade.`)
  }
  if (id === 'ruas') {
    if (!alternate) return answer(false, 'Inverta primeiro a aresta B → D no controle do grafo.')
    const target = submission.destination
    const before = runAlgorithm('bfs', challengeGraph(id), { source: 'A', target })
    const after = runAlgorithm('bfs', graph, { source: 'A', target })
    return target && before.ok && after.ok && before.value.status === 'completed' && after.value.status === 'unreachable'
      ? answer(true, 'D era alcançável por B. Depois da inversão, o arco sai de D e a busca a partir de A não consegue entrar em D.')
      : answer(false, 'Siga as setas partindo de A e procure um vértice sem arco de entrada após a inversão.')
  }
  const first = integer(submission.cost), second = integer(submission.alternateCost)
  if (first === null || second === null) return answer(false, 'Informe dois custos inteiros, um para cada cenário.')
  const options = { source: 'A', target: 'B' }
  const distance = runAlgorithm('dijkstra', graph, options)
  const price = runAlgorithm('dijkstra', challengeGraph(id, true), options)
  return distance.ok && price.ok && distance.value.summary.cost === first && price.value.summary.cost === second
    ? answer(true, 'Por distância, vale percorrer 1 + 1 via C. Por custo, o trecho direto de peso 3 fica mais barato que 4 + 4.')
    : answer(false, 'Compare separadamente a aresta direta A–B e a soma A–C–B. Cada cenário tem pesos próprios.')
}
