import { record, validateGraph } from '../graph/model'
import { examples } from '../graph/examples'

export type Theme = 'auto' | 'light' | 'dark' | 'contrast'
export interface Preferences { theme: Theme; largeText: boolean; reducedMotion: boolean }
export interface Progress { lessons: string[]; challenges: string[] }
export const KEYS = { settings: 'graphlab:v1:settings', progress: 'graphlab:v1:progress', graph: 'graphlab:v1:graph' }
export const defaultPreferences: Preferences = { theme: 'auto', largeText: false, reducedMotion: false }
export const emptyProgress = (): Progress => ({ lessons: [], challenges: [] })

function read(key: keyof typeof KEYS): unknown {
  try { return JSON.parse(localStorage.getItem(KEYS[key]) ?? 'null') }
  catch { return null }
}

export function save(key: keyof typeof KEYS, value: unknown) {
  try { localStorage.setItem(KEYS[key], JSON.stringify(value)) }
  catch { /* A sessão permanece utilizável sem armazenamento. */ }
}

export function clearStorage() {
  for (const key of Object.values(KEYS)) {
    try { localStorage.removeItem(key) }
    catch { /* O armazenamento pode estar indisponível. */ }
  }
}

export function readGraph() {
  const loaded = validateGraph(read('graph'))
  return loaded.ok ? loaded.value : examples.entrega.create()
}

function stringList(value: unknown): string[] {
  return Array.isArray(value) && value.every(item => typeof item === 'string') ? [...new Set<string>(value)] : []
}

export function readProgress(): Progress {
  const value = read('progress')
  return record(value) ? { lessons: stringList(value.lessons), challenges: stringList(value.challenges) } : emptyProgress()
}

export function readPreferences(): Preferences {
  const value = read('settings')
  if (!record(value)) return { ...defaultPreferences }
  const { theme } = value
  return {
    theme: theme === 'light' || theme === 'dark' || theme === 'contrast' ? theme : 'auto',
    largeText: value.largeText === true,
    reducedMotion: value.reducedMotion === true,
  }
}
