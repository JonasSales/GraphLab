import type { Graph } from '../types/graph'

const layout = [{ x: 45, y: 155 }, { x: 170, y: 45 }, { x: 170, y: 265 },
  { x: 345, y: 45 }, { x: 345, y: 265 }, { x: 472, y: 155 }]

export function exampleGraph(labels: string, links: [string, string, number][], weighted = true, directed = false): Graph {
  return {
    schemaVersion: 1, directed, weighted,
    vertices: [...labels].map((label, index) => ({ id: label, label, position: { ...layout[index] } })),
    edges: links.map(([source, target, weight]) => ({ id: `${source}-${target}`, source, target, weight })),
  }
}

export const examples = {
  entrega: { name: 'Rota de entrega', description: 'Seis vértices e pesos variados.', create: () => exampleGraph('ABCDEF', [
    ['A', 'B', 4], ['A', 'C', 2], ['B', 'C', 5], ['B', 'D', 3], ['C', 'E', 1], ['D', 'E', 4], ['D', 'F', 2], ['E', 'F', 3],
  ]) },
  labirinto: { name: 'Labirinto', description: 'Caminhos com números de saltos diferentes.', create: () => exampleGraph('ABCDEF', [
    ['A', 'B', 1], ['A', 'C', 1], ['B', 'D', 1], ['D', 'E', 1], ['E', 'F', 1], ['C', 'F', 1],
  ], false) },
  rede: { name: 'Rede de computadores', description: 'Ciclo com empates no custo mínimo.', create: () => exampleGraph('ABCDE', [
    ['A', 'B', 1], ['B', 'D', 1], ['D', 'E', 1], ['E', 'C', 1], ['C', 'A', 1], ['B', 'C', 3],
  ]) },
  ruas: { name: 'Ruas de mão única', description: 'Arcos que modelam a direção do trânsito.', create: () => exampleGraph('ABCD', [
    ['A', 'B', 1], ['B', 'D', 1], ['A', 'C', 1],
  ], false, true) },
  saltos: { name: 'Saltos e custos', description: 'BFS e Dijkstra escolhem trajetos diferentes.', create: () => exampleGraph('ABC', [
    ['A', 'B', 9], ['A', 'C', 1], ['C', 'B', 1],
  ]) },
  desconexo: { name: 'Grafo desconexo', description: 'Duas componentes e um vértice isolado.', create: () => exampleGraph('ABCDE', [
    ['A', 'B', -2], ['C', 'D', 0],
  ]) },
}
export type ExampleId = keyof typeof examples
