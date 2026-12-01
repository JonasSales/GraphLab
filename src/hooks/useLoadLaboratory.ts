import { useNavigate } from 'react-router-dom'
import { useLab } from '../store/lab'
import type { AlgorithmId, ExecutionOptions, Graph } from '../types/graph'

export function useLoadLaboratory() {
  const navigate = useNavigate()
  return (graph: Graph, algorithm: AlgorithmId = 'bfs', options?: ExecutionOptions) => {
    const lab = useLab.getState()
    if (lab.graph.vertices.length && !window.confirm('Abrir este exemplo e substituir o grafo atual do laboratório?')) return
    lab.pause()
    const changed = lab.change(() => graph, true, options, algorithm)
    if (changed.ok) void navigate('/laboratorio')
  }
}
