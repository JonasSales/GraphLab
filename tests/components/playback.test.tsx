// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { act, cleanup, render, renderHook, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { PlaybackControls, Pseudocode } from '../../src/components/execution/ExecutionPanel'
import { examples } from '../../src/graph/examples'
import { usePlayback } from '../../src/hooks/usePlayback'
import { createLab, useLab } from '../../src/store/lab'
import { KEYS, readGraph, readPreferences, readProgress } from '../../src/store/storage'

afterEach(() => {
  cleanup()
  useLab.getState().resetLocal()
  localStorage.clear()
  vi.useRealTimers()
})

it('avança somente ao reproduzir, muda velocidade e pausa ao desmontar', () => {
  vi.useFakeTimers()
  const lab = createLab(examples.entrega.create())
  lab.getState().prepare()
  const hook = renderHook(() => usePlayback(lab))
  act(() => vi.advanceTimersByTime(1000))
  expect(lab.getState().index).toBe(0)
  act(() => lab.getState().play())
  act(() => vi.advanceTimersByTime(1800))
  expect(lab.getState().index).toBe(2)
  act(() => lab.getState().setSpeed(4))
  act(() => vi.advanceTimersByTime(225))
  expect(lab.getState().index).toBe(3)
  hook.unmount()
  act(() => vi.advanceTimersByTime(5000))
  expect(lab.getState()).toMatchObject({ index: 3, playback: 'paused' })
})

it('bloqueia mudanças estruturais durante reprodução e invalida somente alterações matemáticas', () => {
  const lab = createLab(examples.entrega.create())
  lab.getState().prepare()
  const initial = lab.getState().result
  lab.getState().moveVertices(new Map([['A', { x: 20, y: 22 }]]))
  expect(lab.getState().result).toBe(initial)
  lab.getState().play()
  expect(lab.getState().updateEdge('A-B', { weight: 7 }).ok).toBe(false)
  lab.getState().pause()
  expect(lab.getState().updateEdge('A-B', { weight: 7 }).ok).toBe(true)
  expect(lab.getState().result).toBeNull()
  expect(readGraph().edges[0].weight).toBe(7)
})

it('reproduz controles de navegação e destaca a linha do mesmo frame', async () => {
  const user = userEvent.setup()
  useLab.getState().prepare()
  function Preview() {
    const { result, index } = useLab()
    const frame = result?.frames[index]
    return <><PlaybackControls result={result} frame={frame} /><Pseudocode algorithm="bfs" line={frame?.codeLineId} /></>
  }
  render(<Preview />)
  expect(screen.getByText(/nível\[origem\]/).parentElement).toHaveAttribute('aria-current', 'step')
  await user.click(screen.getByRole('button', { name: 'Próxima etapa' }))
  expect(screen.getByText(/retire e visite/).parentElement).toHaveAttribute('aria-current', 'step')
  await user.click(screen.getByRole('button', { name: 'Etapa anterior' }))
  expect(screen.getByText(/nível\[origem\]/).parentElement).toHaveAttribute('aria-current', 'step')
  await user.click(screen.getByRole('button', { name: 'Ir ao fim' }))
  expect(screen.getAllByRole('status')[0].textContent).toMatch(/Caminho encontrado/)
})

it('recupera rascunho e preferências com formato inválido sem interromper a sessão', () => {
  localStorage.setItem(KEYS.graph, '{"schemaVersion":99}')
  localStorage.setItem(KEYS.settings, '{"theme":"inválido","largeText":true}')
  localStorage.setItem(KEYS.progress, '{"lessons":[1],"challenges":["entrega","entrega"]}')
  expect(readGraph()).toEqual(examples.entrega.create())
  expect(readPreferences()).toMatchObject({ theme: 'auto', largeText: true })
  expect(readProgress()).toEqual({ lessons: [], challenges: ['entrega'] })
})
