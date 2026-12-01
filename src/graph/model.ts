import type { Edge, Graph, Validation, Vertex } from '../types/graph'

export const MAX_VERTICES = 30
export const MAX_EDGES = 200
export const MAX_LABEL = 24
export const MAX_FILE_BYTES = 256 * 1024

export const lexical = (a: string, b: string) => a < b ? -1 : a > b ? 1 : 0
export const edgeKey = (a: string, b: string, directed: boolean) =>
  JSON.stringify(!directed && lexical(a, b) > 0 ? [b, a] : [a, b])
export const effectiveWeight = (graph: Graph, edge: Edge) => graph.weighted ? edge.weight : 1
export const validWeight = (weight: unknown): weight is number =>
  typeof weight === 'number' && Number.isInteger(weight) && weight >= -999 && weight <= 999
export const emptyGraph = (): Graph => ({ schemaVersion: 1, directed: false, weighted: false, vertices: [], edges: [] })
export const record = (value: unknown): value is Record<string, unknown> => Boolean(value) && typeof value === 'object' && !Array.isArray(value)
const encodedSize = (value: string) => new TextEncoder().encode(value).byteLength
const fail = (error: string) => ({ ok: false, error } as const)
const validId = (value: unknown): value is string => typeof value === 'string' && Boolean(value.trim())
const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)

export function validateGraph(input: unknown): Validation<Graph> {
  if (!record(input) || input.schemaVersion !== 1) return fail('Versão do grafo inválida. Use schemaVersion 1.')
  const { directed, weighted, vertices, edges } = input
  if (typeof directed !== 'boolean' || typeof weighted !== 'boolean' || !Array.isArray(vertices) || !Array.isArray(edges)) {
    return fail('Informe direção, ponderação, lista de vértices e lista de arestas.')
  }
  if (vertices.length > MAX_VERTICES) return fail(`Um grafo pode ter até ${MAX_VERTICES} vértices.`)
  if (edges.length > MAX_EDGES) return fail(`Um grafo pode ter até ${MAX_EDGES} arestas.`)
  const vertexIds = new Set<string>()
  const labels = new Set<string>()
  const cleanVertices: Vertex[] = []
  for (const vertex of vertices) {
    if (!record(vertex) || !validId(vertex.id) || vertexIds.has(vertex.id)) return fail('IDs dos vértices devem ser preenchidos e únicos.')
    if (typeof vertex.label !== 'string') return fail('Informe um rótulo textual para cada vértice.')
    const label = vertex.label.trim()
    if (!label || [...label].length > MAX_LABEL || labels.has(label)) return fail(`Use rótulos únicos com 1 a ${MAX_LABEL} caracteres.`)
    const position = vertex.position
    if (!record(position) || !finite(position.x) || !finite(position.y)) return fail('As coordenadas dos vértices devem ser números finitos.')
    vertexIds.add(vertex.id)
    labels.add(label)
    cleanVertices.push({ id: vertex.id, label, position: { x: position.x, y: position.y } })
  }
  const edgeIds = new Set<string>()
  const keys = new Set<string>()
  const cleanEdges: Edge[] = []
  for (const edge of edges) {
    if (!record(edge) || !validId(edge.id) || edgeIds.has(edge.id)) return fail('IDs das arestas devem ser preenchidos e únicos.')
    const { id, source, target, weight } = edge
    if (!validId(source) || !validId(target) || !vertexIds.has(source) || !vertexIds.has(target)) {
      return fail('Cada aresta precisa ligar dois vértices existentes.')
    }
    if (source === target) return fail('Laços não são permitidos. Escolha dois vértices distintos.')
    const key = edgeKey(source, target, directed)
    if (keys.has(key)) return fail('Já existe uma aresta nessa ligação.')
    if (!validWeight(weight)) return fail('Informe um peso inteiro entre −999 e 999.')
    keys.add(key)
    edgeIds.add(id)
    cleanEdges.push({ id, source, target, weight })
  }
  const value: Graph = { schemaVersion: 1, directed, weighted, vertices: cleanVertices, edges: cleanEdges }
  if (encodedSize(JSON.stringify(value)) > MAX_FILE_BYTES) return fail('O grafo em JSON deve ter até 256 KiB. Reduza o comprimento dos IDs.')
  return { ok: true, value }
}

export function importGraph(json: string): Validation<Graph> {
  if (encodedSize(json) > MAX_FILE_BYTES) return fail('O arquivo JSON deve ter até 256 KiB.')
  try {
    return validateGraph(JSON.parse(json))
  } catch {
    return fail('JSON inválido. Verifique o formato do arquivo.')
  }
}

export function serializeGraph(graph: Graph) {
  const pretty = JSON.stringify(graph, null, 2)
  return encodedSize(pretty) <= MAX_FILE_BYTES ? pretty : JSON.stringify(graph)
}

export function nextIdentifier(ids: Iterable<string>, prefix: string) {
  const used = new Set(ids)
  let number = 1
  while (used.has(prefix + number)) number++
  return prefix + number
}

export function nextLabel(vertices: Vertex[]) {
  const labels = new Set(vertices.map(vertex => vertex.label))
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  for (const name of letters) if (!labels.has(name)) return name
  return nextIdentifier(labels, 'V')
}

export function undirectedGroups(graph: Graph) {
  const groups = new Map<string, Edge[]>()
  for (const edge of graph.edges) {
    const key = edgeKey(edge.source, edge.target, false)
    const group = groups.get(key)
    if (group) group.push(edge)
    else groups.set(key, [edge])
  }
  return [...groups.values()]
}

export function convertDirection(graph: Graph, directed: boolean, choices: Record<string, string> = {}): Validation<Graph> {
  if (directed) return validateGraph({ ...graph, directed })
  const edges: Edge[] = []
  for (const group of undirectedGroups(graph)) {
    const [first, second] = group
    if (!second || first.weight === second.weight) {
      edges.push(first)
      continue
    }
    const selection = group.find(edge => edge.id === choices[first.id])
    if (!selection) return fail('Escolha o peso que será mantido em cada par de arcos opostos.')
    edges.push(selection)
  }
  return validateGraph({ ...graph, directed, edges })
}
