import { describe, expect, it } from 'vitest'
import { adjacency, adjacencyMatrix, graphStats } from '../../src/graph/adjacency'
import { exampleGraph, examples } from '../../src/graph/examples'
import { convertDirection, emptyGraph, importGraph, MAX_FILE_BYTES, serializeGraph, validateGraph } from '../../src/graph/model'

describe('Modelo e serialização', () => {
  it('exporta e importa exatamente os dados do grafo', () => {
    for (const { create } of Object.values(examples)) {
      const graph = create()
      expect(importGraph(serializeGraph(graph))).toEqual({ ok: true, value: graph })
    }
  })
  it('preserva a possibilidade de reimportar um grafo próximo do limite de bytes', () => {
    const graph = exampleGraph('A', [])
    graph.vertices[0].id = 'x'
    const margin = MAX_FILE_BYTES - JSON.stringify(graph).length
    graph.vertices[0].id += 'x'.repeat(margin - 4)
    const compact = serializeGraph(graph)
    expect(compact).toBe(JSON.stringify(graph))
    expect(importGraph(compact)).toEqual({ ok: true, value: graph })
  })
  it('rejeita arquivos grandes, versões desconhecidas e JSON inválido', () => {
    expect(importGraph('á'.repeat(MAX_FILE_BYTES / 2 + 1)).ok).toBe(false)
    expect(importGraph('{"schemaVersion":2}').ok).toBe(false)
    expect(importGraph('{ erro').ok).toBe(false)
  })
  it('valida limites, referências, laços, paralelas, posição, rótulo e peso', () => {
    const graph = examples.saltos.create()
    for (const edges of [
      [{ ...graph.edges[0], target: 'X' }],
      [{ ...graph.edges[0], target: 'A' }],
      [{ ...graph.edges[0], weight: 1000 }],
      [{ ...graph.edges[0], weight: 1.1 }],
      [graph.edges[0], { id: 'oposto', source: 'B', target: 'A', weight: 2 }],
    ]) expect(validateGraph({ ...graph, edges }).ok).toBe(false)
    expect(validateGraph({ ...graph, vertices: [graph.vertices[0], { ...graph.vertices[1], label: ' A ' }] }).ok).toBe(false)
    expect(validateGraph({ ...graph, vertices: [{ ...graph.vertices[0], position: { x: Infinity, y: 0 } }] }).ok).toBe(false)
    expect(validateGraph({ ...emptyGraph(), vertices: Array(31).fill(graph.vertices[0]) }).ok).toBe(false)
    expect(validateGraph({ ...graph, edges: Array(201).fill(graph.edges[0]) }).ok).toBe(false)
  })
  it('solicita resolução dos pesos em arcos opostos', () => {
    const graph = exampleGraph('AB', [['A', 'B', -6], ['B', 'A', 0]], false, true)
    expect(convertDirection(graph, false).ok).toBe(false)
    expect(convertDirection(graph, false, { 'A-B': 'B-A' })).toMatchObject({ value: { directed: false, edges: [graph.edges[1]] } })
  })
  it('diferencia peso zero, ausência, sentido e grau', () => {
    const graph = exampleGraph('ABC', [['A', 'B', 0], ['B', 'C', -2]], true, true)
    expect(adjacency(graph).get('C')).toEqual([])
    expect(adjacencyMatrix(graph)).toEqual([[null, 0, null], [null, null, -2], [null, null, null]])
    expect(adjacencyMatrix({ ...graph, directed: false, weighted: false })).toEqual([[0, 1, 0], [1, 0, 1], [0, 1, 0]])
    expect(graphStats(graph)).toMatchObject({ density: 1 / 3, degrees: [{ incoming: 0, outgoing: 1 }, { incoming: 1, outgoing: 1 }, { incoming: 1, outgoing: 0 }] })
  })
})
