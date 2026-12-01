import type { AlgorithmId } from '../types/graph'

export interface CodeLine { id: string; text: string }
const lines = (entries: [string, string][]): CodeLine[] => entries.map(([id, text]) => ({ id, text }))

export const pseudocode: Record<AlgorithmId, CodeLine[]> = {
  bfs: lines([
    ['init', 'nível[origem] ← 0; fila ← [origem]'],
    ['visit', 'enquanto houver fila: retire e visite u'],
    ['inspect', '  para cada vizinho v de u:'],
    ['skip', '    se v já foi descoberto: continue'],
    ['discover', '    pred[v] ← u; nível[v] ← nível[u] + 1\n    coloque v no fim da fila'],
    ['finish', 'reconstrua o caminho se houver destino'],
  ]),
  dfs: lines([
    ['init', 'pilha ← [origem]; visite origem'],
    ['inspect', 'enquanto houver pilha: examine o próximo vizinho v de u'],
    ['skip', '  se v já está visitado: continue'],
    ['descend', '  pred[v] ← u; visite v e empilhe seu frame'],
    ['backtrack', '  se u não tem mais vizinhos: desempilhe u'],
    ['finish', 'reconstrua o caminho se houver destino'],
  ]),
  dijkstra: lines([
    ['init', 'dist[*] ← ∞; dist[origem] ← 0; heap ← [(0, origem)]'],
    ['stale', 'ao extrair (d, u): ignore se d ≠ dist[u] ou u já finalizado'],
    ['visit', 'finalize u com a menor distância atual'],
    ['inspect', '  para cada (u, v, peso): calcule dist[u] + peso'],
    ['skip', '    se v finalizado ou sem melhora: continue'],
    ['relax', '    dist[v] ← candidato; pred[v] ← u\n    insira (dist[v], v) no heap'],
    ['finish', 'retorne distâncias e caminho, se alcançável'],
  ]),
  prim: lines([
    ['init', 'floresta ← ∅; heap ← ∅'],
    ['root', 'comece uma componente por uma raiz'],
    ['candidates', 'para cada adjacência: empilhe se cruza para fora'],
    ['inside', '  se os extremos já estão incluídos: ignore'],
    ['inspect', '  retire do heap a aresta candidata de menor peso'],
    ['skip', '  se o destino já está incluído: descarte'],
    ['accept', '  aceite a aresta, inclua o destino e insira suas candidatas'],
    ['finish', 'retorne a floresta e a soma dos pesos efetivos'],
  ]),
  kruskal: lines([
    ['init', 'ordene por peso e ID; crie um conjunto por vértice'],
    ['inspect', 'para cada aresta (u, v) em ordem:'],
    ['skip', '  se u e v têm a mesma raiz: descarte'],
    ['accept', '  una os conjuntos e aceite a aresta'],
    ['finish', 'retorne a floresta e a soma dos pesos efetivos'],
  ]),
}

export const algorithms = {
  bfs: { name: 'BFS', fullName: 'Busca em largura', structure: 'Fila FIFO', complexity: 'O(V + E)', description: 'Explora por níveis e encontra caminhos com o menor número de arestas.' },
  dfs: { name: 'DFS', fullName: 'Busca em profundidade', structure: 'Pilha de frames', complexity: 'O(V + E)', description: 'Segue um ramo até o fim e retorna pela pilha. O caminho vem da árvore da busca.' },
  dijkstra: { name: 'Dijkstra', fullName: 'Menor custo', structure: 'Heap mínimo', complexity: 'O((V + E) log V)', description: 'Melhora distâncias conhecidas por relaxamento e finaliza a menor distância candidata.' },
  prim: { name: 'Prim', fullName: 'Floresta geradora mínima', structure: 'Heap de arestas', complexity: 'O(E log E + V)', description: 'Expande uma componente pela aresta candidata de menor peso.' },
  kruskal: { name: 'Kruskal', fullName: 'Floresta geradora mínima', structure: 'Union-Find', complexity: 'O(E log E + V)', description: 'Percorre as arestas em ordem de peso e une componentes sem fechar ciclos.' },
} satisfies Record<AlgorithmId, { name: string; fullName: string; structure: string; complexity: string; description: string }>
