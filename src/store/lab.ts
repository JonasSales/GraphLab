import { create } from 'zustand'
import { runAlgorithm } from '../algorithms'
import { examples } from '../graph/examples'
import { lexical, nextIdentifier, nextLabel, validateGraph } from '../graph/model'
import type { ExecutionResult } from '../types/execution'
import type { AlgorithmId, Edge, ExecutionOptions, Graph, Validation, Vertex } from '../types/graph'
import { readGraph, save } from './storage'

export type Playback = 'idle' | 'ready' | 'playing' | 'paused' | 'finished'
export type Speed = 0.5 | 1 | 2 | 4

type Edit = Validation<Graph>
type Input = (graph: Graph) => Graph

const stopped = { result: null, index: 0, playback: 'idle' } as const
const defaultOptions = (graph: Graph, algorithm: AlgorithmId): ExecutionOptions => {
  const ids = graph.vertices.map(vertex => vertex.id).sort(lexical)
  if (algorithm === 'kruskal' || algorithm === 'prim') return {}
  return { source: ids[0], target: ids.length > 1 ? ids.at(-1) : undefined }
}

interface Laboratory {
  graph: Graph
  algorithm: AlgorithmId
  options: ExecutionOptions
  result: ExecutionResult | null
  index: number
  playback: Playback
  speed: Speed
  graphRevision: number
  change: (input: Input, replace?: boolean, options?: ExecutionOptions, algorithm?: AlgorithmId) => Edit
  addVertex: (label?: string, position?: Vertex['position']) => Edit
  addEdge: (source: string, target: string, weight: number) => Edit
  updateEdge: (id: string, update: Partial<Pick<Edge, 'source' | 'target' | 'weight'>>) => Edit
  moveVertices: (positions: ReadonlyMap<string, Vertex['position']>) => void
  setParameters: (algorithm: AlgorithmId, options?: ExecutionOptions) => void
  prepare: () => Validation<ExecutionResult>
  setSpeed: (speed: Speed) => void
  play: () => void
  pause: () => void
  seek: (index: number) => void
  tick: () => void
  resetLocal: () => void
}

export function createLab(initial = readGraph()) {
  return create<Laboratory>((set, get) => ({
    graph: initial, algorithm: 'bfs', options: defaultOptions(initial, 'bfs'), speed: 1, graphRevision: 0, ...stopped,
    change: (edit, replace = false, options, algorithm) => {
      const current = get()
      if (current.playback === 'playing') return { ok: false, error: 'Pause a reprodução para editar o grafo.' }
      const checked = validateGraph(edit(current.graph))
      if (!checked.ok) return checked
      const graph = checked.value
      const activeAlgorithm = algorithm ?? current.algorithm
      const defaults = defaultOptions(graph, activeAlgorithm)
      const hasVertex = (id: string | undefined) => graph.vertices.some(vertex => vertex.id === id)
      const currentOptions = { source: hasVertex(current.options.source) ? current.options.source : defaults.source,
        target: hasVertex(current.options.target) ? current.options.target : undefined }
      const nextOptions = options ?? (replace ? defaults : currentOptions)
      save('graph', graph)
      set({ ...stopped, graph, options: nextOptions, algorithm: activeAlgorithm,
        graphRevision: replace ? current.graphRevision + 1 : current.graphRevision })
      return checked
    },
    addVertex: (label, position) => get().change(graph => {
      const index = graph.vertices.length
      return { ...graph, vertices: [...graph.vertices, {
        id: nextIdentifier(graph.vertices.map(vertex => vertex.id), 'v'),
        label: label ?? nextLabel(graph.vertices),
        position: position ?? { x: 60 + index % 5 * 93, y: 65 + Math.floor(index / 5) * 76 },
      }] }
    }),
    addEdge: (source, target, weight) => get().change(graph => ({
      ...graph, edges: [...graph.edges, { id: nextIdentifier(graph.edges.map(edge => edge.id), 'e'), source, target, weight }],
    })),
    updateEdge: (id, update) => get().change(graph => ({
      ...graph, edges: graph.edges.map(edge => edge.id === id ? { ...edge, ...update } : edge),
    })),
    moveVertices: positions => {
      const { graph } = get()
      const moved = { ...graph, vertices: graph.vertices.map(vertex => {
        const position = positions.get(vertex.id)
        return position && Number.isFinite(position.x) && Number.isFinite(position.y) ? { ...vertex, position } : vertex
      }) }
      if (validateGraph(moved).ok) set({ graph: moved })
    },
    setParameters: (algorithm, options) => {
      if (get().playback === 'playing') return
      set({ algorithm, options: options ?? defaultOptions(get().graph, algorithm), ...stopped })
    },
    prepare: () => {
      const { algorithm, graph, options, playback } = get()
      if (playback === 'playing') return { ok: false, error: 'Pause a reprodução antes de gerar um novo rastro.' }
      const execution = runAlgorithm(algorithm, graph, options)
      if (execution.ok) set({ result: execution.value, index: 0, playback: 'ready' })
      return execution
    },
    setSpeed: speed => set({ speed }),
    play: () => {
      const { result, playback } = get()
      if (!result) return
      set({ playback: 'playing', ...(playback === 'finished' && { index: 0 }) })
    },
    pause: () => { if (get().playback === 'playing') set({ playback: 'paused' }) },
    seek: index => {
      const { result } = get()
      if (!result) return
      const limit = result.frames.length - 1
      const next = Math.min(Math.max(index, 0), limit)
      set({ index: next, playback: next === limit ? 'finished' : next === 0 ? 'ready' : 'paused' })
    },
    tick: () => {
      const { index, playback, result } = get()
      if (playback !== 'playing' || !result) return
      const next = Math.min(index + 1, result.frames.length - 1)
      set({ index: next, playback: next === result.frames.length - 1 ? 'finished' : 'playing' })
    },
    resetLocal: () => {
      const graph = examples.entrega.create()
      set(current => ({ graph, graphRevision: current.graphRevision + 1, algorithm: 'bfs', options: defaultOptions(graph, 'bfs'), speed: 1, ...stopped }))
    },
  }))
}
export const useLab = createLab()
