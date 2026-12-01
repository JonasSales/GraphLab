import { describe, expect, it } from 'vitest'
import { runAlgorithm } from '../../src/algorithms'
import { pseudocode } from '../../src/content/pseudocode'
import { exampleGraph, examples } from '../../src/graph/examples'
import { effectiveWeight, emptyGraph } from '../../src/graph/model'
import type { AlgorithmId, ExecutionOptions, Graph } from '../../src/types/graph'

const algs: AlgorithmId[] = ['bfs', 'dfs', 'dijkstra', 'prim', 'kruskal']
const sample = examples.entrega.create()
const route = { source: 'A', target: 'F' }
function run(algorithm: AlgorithmId, graph: Graph = sample, options: ExecutionOptions = route) {
  const checked = runAlgorithm(algorithm, graph, options)
  if (!checked.ok) throw new Error(checked.error)
  return checked.value
}

describe('Buscas e menor caminho', () => {
  it('BFS calcula uma rota mínima em saltos, níveis, fila e predecessores', () => {
    const result = run('bfs')
    expect(result.summary.path).toEqual(['A', 'B', 'D', 'F'])
    expect(result.summary.hops).toBe(3)
    expect(result.frames[0].frontier).toEqual(['A'])
    expect(result.frames.at(-1)).toMatchObject({
      distances: { A: 0, B: 1, C: 1, D: 2, E: 2, F: 3 },
      predecessors: { A: null, B: 'A', C: 'A', D: 'B', E: 'C', F: 'D' },
      metrics: { inspectedEdges: 16, visitedCount: 6, relaxations: 0 },
    })
    expect(run('bfs', sample, { source: 'A' }).frames.at(-1)?.selectedEdges).toHaveLength(5)
  })
  it('DFS reproduz a ordem recursiva, retorna pelo frame anterior e pode produzir caminho mais longo', () => {
    const result = run('dfs')
    expect(result.summary.visitOrder).toEqual(['A', 'B', 'C', 'E', 'D', 'F'])
    expect(result.summary.path).toEqual(['A', 'B', 'C', 'E', 'D', 'F'])
    expect(result.summary.hops).toBeGreaterThan(run('bfs').summary.hops ?? 0)
    expect(result.frames.filter(frame => frame.kind === 'backtrack')).toHaveLength(6)
    expect(result.frames.find(frame => frame.kind === 'backtrack')?.frontier).toEqual(['A', 'B', 'C', 'E', 'D'])
  })
  it('Dijkstra calcula distâncias finais e soma dos pesos do caminho', () => {
    const result = run('dijkstra')
    expect(result.summary).toMatchObject({ path: ['A', 'C', 'E', 'F'], pathEdges: ['A-C', 'C-E', 'E-F'], cost: 6 })
    expect(result.frames.at(-1)?.distances).toEqual({ A: 0, B: 4, C: 2, D: 7, E: 3, F: 6 })
    expect(result.frames.some(frame => frame.codeLineId === 'skip' && frame.message.includes(' + '))).toBe(true)
    expect(result.frames.at(-1)?.metrics.relaxations).toBe(result.frames.filter(frame => frame.kind === 'relax').length)
  })
  it('usa peso zero, desempata por ID e descarta entradas obsoletas do heap', () => {
    const graph = exampleGraph('ABCD', [['A', 'C', 0], ['A', 'B', 0], ['A', 'D', 7], ['C', 'D', 1], ['B', 'D', 1]], true, true)
    const result = run('dijkstra', graph, { source: 'A', target: 'D' })
    expect(result.summary).toMatchObject({ path: ['A', 'B', 'D'], visitOrder: ['A', 'B', 'C', 'D'], cost: 1 })
    expect(result.frames.some(frame => frame.codeLineId === 'stale')).toBe(true)
  })
  it('distingue saltos de custo ponderado', () => {
    const graph = examples.saltos.create()
    const options = { source: 'A', target: 'B' }
    expect(run('bfs', graph, options).summary).toMatchObject({ path: ['A', 'B'], hops: 1 })
    expect(run('dijkstra', graph, options).summary).toMatchObject({ path: ['A', 'C', 'B'], cost: 2, hops: 2 })
  })
  it.each(['bfs', 'dfs', 'dijkstra'] as const)('%s respeita arcos sem volta, isolados e origem igual ao destino', algorithm => {
    const graph = exampleGraph('ABC', [['A', 'B', 1]], false, true)
    const result = run(algorithm, graph, { source: 'B', target: 'A' })
    expect(result.status).toBe('unreachable')
    expect(result.summary).not.toHaveProperty('cost')
    expect(result.summary).not.toHaveProperty('path')
    expect(run(algorithm, graph, { source: 'C', target: 'C' }).summary).toMatchObject({ path: ['C'], pathEdges: [], hops: 0 })
  })
  it('retorna erro tipado para origem/destino ausentes ou peso efetivo negativo', () => {
    expect(runAlgorithm('bfs', sample).ok).toBe(false)
    expect(runAlgorithm('dfs', sample, { source: 'A', target: 'X' }).ok).toBe(false)
    const graph = examples.desconexo.create()
    expect(runAlgorithm('dijkstra', graph, { source: 'A' })).toMatchObject({ ok: false, error: expect.stringContaining('não negativos') })
    expect(run('dijkstra', { ...graph, weighted: false }, { source: 'A', target: 'B' }).summary.cost).toBe(1)
  })
})

describe('Árvores e florestas', () => {
  it.each(['prim', 'kruskal'] as const)('%s calcula custo 11 no grafo padrão e trata singleton', algorithm => {
    const result = run(algorithm)
    expect(result.summary.cost).toBe(11)
    expect(new Set(result.summary.selectedEdges)).toEqual(new Set(['C-E', 'A-C', 'D-F', 'B-D', 'E-F']))
    expect(run(algorithm, exampleGraph('A', []), {}).summary).toMatchObject({ cost: 0, selectedEdges: [], components: [['A']] })
  })
  it.each(['prim', 'kruskal'] as const)('%s calcula floresta com pesos negativo e zero e componente isolada', algorithm => {
    const result = run(algorithm, examples.desconexo.create(), {})
    expect(result.status).toBe('forest')
    expect(result.summary).toMatchObject({ cost: -2, components: [['A', 'B'], ['C', 'D'], ['E']] })
    expect(result.frames.at(-1)?.metrics.acceptedEdges).toBe(2)
    expect(run(algorithm, examples.rede.create(), {}).summary.cost).toBe(4)
    expect(runAlgorithm(algorithm, examples.ruas.create()).ok).toBe(false)
    expect(runAlgorithm(algorithm, emptyGraph()).ok).toBe(false)
  })
  it('Prim respeita a raiz escolhida e Kruskal rejeita arestas de ciclo', () => {
    expect(run('prim', sample, { source: 'F' }).summary.visitOrder[0]).toBe('F')
    const result = run('kruskal', examples.rede.create(), {})
    expect(result.frames.some(frame => frame.codeLineId === 'skip' && frame.message.includes('ciclo'))).toBe(true)
    expect(result.frames.at(-1)?.metrics.inspectedEdges).toBe(6)
  })
})

describe('Rastros', () => {
  it.each(algs)('%s produz snapshots imutáveis, determinísticos e sincronizados', algorithm => {
    const result = run(algorithm)
    expect(result).toEqual(run(algorithm))
    expect(Object.isFrozen(result.frames)).toBe(true)
    const ids = new Set(pseudocode[algorithm].map(line => line.id))
    result.frames.forEach((frame, index) => {
      expect(frame.index).toBe(index)
      expect(ids.has(frame.codeLineId)).toBe(true)
      expect(Object.isFrozen(frame)).toBe(true)
      expect(Object.isFrozen(frame.metrics)).toBe(true)
      expect(Object.isFrozen(frame.visited)).toBe(true)
      if (index) expect(frame.metrics).not.toBe(result.frames[index - 1].metrics)
    })
    expect(result.frames.at(-1)).toMatchObject({ kind: 'finish', visited: result.summary.visitOrder })
    if (result.summary.path) expect(result.frames.at(-1)?.path).toEqual(result.summary.path)
    if (result.summary.selectedEdges) expect(result.frames.at(-1)?.selectedEdges).toEqual(result.summary.selectedEdges)
  })
})

const random = (seed: number) => {
  let value = seed
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0
    return value
  }
}

function generated(seed: number, negative: boolean, connected: boolean) {
  const labels = 'ABCDE'
  const rand = random(seed)
  const edges: [string, string, number][] = []
  for (let i = 0; i < labels.length; i++) for (let j = i + 1; j < labels.length; j++) {
    if (rand() % 7 < 4 || (connected && j === i + 1)) {
      edges.push([labels[i], labels[j], rand() % 10 - (negative ? 4 : 0)])
    }
  }
  return exampleGraph(labels, edges, true, !connected && seed % 2 === 0)
}

function referenceDistances(graph: Graph) {
  const distances = new Map(graph.vertices.map(vertex => [vertex.id, vertex.id === 'A' ? 0 : Infinity]))
  const arcs = graph.directed ? graph.edges : [...graph.edges, ...graph.edges.map(edge => ({ ...edge, source: edge.target, target: edge.source }))]
  for (let pass = 1; pass < graph.vertices.length; pass++) for (const edge of arcs) {
    distances.set(edge.target, Math.min(distances.get(edge.target) ?? Infinity, (distances.get(edge.source) ?? Infinity) + edge.weight))
  }
  return Object.fromEntries([...distances].map(([id, value]) => [id, Number.isFinite(value) ? value : null]))
}

function enumeratedTreeCost(graph: Graph) {
  let best = Infinity
  const all = graph.edges
  for (let mask = 0; mask < 2 ** all.length; mask++) {
    const selected = all.filter((_, index) => mask & (1 << index))
    if (selected.length !== graph.vertices.length - 1) continue
    const reached = new Set(['A'])
    for (let pass = 0; pass < graph.vertices.length; pass++) for (const { source, target } of selected) {
      if (reached.has(source) || reached.has(target)) { reached.add(source); reached.add(target) }
    }
    if (reached.size === graph.vertices.length) {
      best = Math.min(best, selected.reduce((sum, edge) => sum + effectiveWeight(graph, edge), 0))
    }
  }
  return best
}

it('compara Dijkstra com Bellman-Ford em 40 grafos pequenos determinísticos', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const graph = generated(seed, false, false)
    expect(run('dijkstra', graph, { source: 'A' }).frames.at(-1)?.distances).toEqual(referenceDistances(graph))
  }
})

it('compara o custo e a conectividade de Prim e Kruskal com enumeração em 32 grafos', () => {
  for (let seed = 1; seed <= 32; seed++) {
    const graph = generated(seed, true, true)
    for (const algorithm of ['prim', 'kruskal'] as const) {
      const result = run(algorithm, graph, {})
      const selected = graph.edges.filter(edge => result.summary.selectedEdges?.includes(edge.id))
      expect(selected).toHaveLength(graph.vertices.length - 1)
      expect(result.summary.cost).toBe(enumeratedTreeCost(graph))
      expect(result.summary.cost).toBe(enumeratedTreeCost({ ...graph, edges: selected }))
    }
  }
})
