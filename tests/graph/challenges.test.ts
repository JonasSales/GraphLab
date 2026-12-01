import { expect, it } from 'vitest'
import { checkChallenge } from '../../src/content/challenges'

it('valida rota, soma inteira, e rejeita salto sem aresta e caminhos caros', () => {
  expect(checkChallenge('entrega', { path: 'a → c → e → f', cost: '6', rationale: 'soma', edges: [] }).correct).toBe(true)
  expect(checkChallenge('entrega', { path: 'A,C,E,F', cost: '6', rationale: 'ultima', edges: [] }).correct).toBe(false)
  expect(checkChallenge('entrega', { path: 'A,F', cost: '6', edges: [] }).correct).toBe(false)
  expect(checkChallenge('entrega', { path: 'A,B,D,F', cost: '9', edges: [] }).correct).toBe(false)
  expect(checkChallenge('entrega', { path: 'A,C,E,F', cost: '6.2', edges: [] }).correct).toBe(false)
})
it('aceita duas árvores ótimas distintas e rejeita árvore mais cara', () => {
  expect(checkChallenge('rede', { edges: ['A-B', 'B-D', 'D-E', 'E-C'] }).correct).toBe(true)
  expect(checkChallenge('rede', { edges: ['C-A', 'B-D', 'D-E', 'E-C'] }).correct).toBe(true)
  expect(checkChallenge('rede', { edges: ['A-B', 'B-D', 'D-E', 'B-C'] }).correct).toBe(false)
  expect(checkChallenge('rede', { edges: ['A-B', 'C-A', 'D-E', 'B-C'] }).correct).toBe(false)
})
it('verifica os dois cenários de logística, a inversão e a ordem de DFS', () => {
  expect(checkChallenge('logistica', { edges: [], cost: '2', alternateCost: '3' }).correct).toBe(true)
  expect(checkChallenge('ruas', { edges: [], destination: 'D' }, false).correct).toBe(false)
  expect(checkChallenge('ruas', { edges: [], destination: 'D' }, true).correct).toBe(true)
  expect(checkChallenge('labirinto', { edges: [], hops: '2', order: 'A B D E F C' }).correct).toBe(true)
})
