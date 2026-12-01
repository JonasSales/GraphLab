import type { RefObject } from 'react'
import { X } from 'lucide-react'
import { usePreferences } from '../../store/preferences'
import { useLab } from '../../store/lab'
import { downloadText } from '../../utils/download'
import type { Theme } from '../../store/storage'

export function PreferencesDialog({ dialog }: { dialog: RefObject<HTMLDialogElement | null> }) {
  const { preferences, progress, setPreferences, clearData } = usePreferences()
  return <dialog ref={dialog} aria-labelledby="preferences-title">
    <div className="dialog-body">
      <div className="dialog-heading"><h2 id="preferences-title">Acessibilidade e dados</h2><button type="button" className="icon-button" aria-label="Fechar preferências" onClick={() => dialog.current?.close()}><X aria-hidden="true" /></button></div>
      <label>Tema <select value={preferences.theme} onChange={event => setPreferences({ theme: event.target.value as Theme })}>
        <option value="auto">Padrão do GraphLab</option><option value="light">Claro</option><option value="dark">Escuro</option><option value="contrast">Alto contraste</option>
      </select></label>
      <label className="check-line"><input type="checkbox" checked={preferences.largeText} onChange={event => setPreferences({ largeText: event.target.checked })} /> Aumentar o texto</label>
      <label className="check-line"><input type="checkbox" checked={preferences.reducedMotion} onChange={event => setPreferences({ reducedMotion: event.target.checked })} /> Reduzir movimento</label>
      <p className="muted">Seu progresso, preferências e último grafo ficam neste navegador.</p>
      <button className="button secondary" type="button" onClick={() =>
        downloadText('graphlab-dados-locais.json', JSON.stringify({ schemaVersion: 1, preferences, progress, graph: useLab.getState().graph }, null, 2))}>Exportar dados locais</button>
      <button className="button subtle danger" type="button" onClick={() => {
        if (window.confirm('Apagar o grafo salvo, as preferências e todo o progresso deste navegador?')) { clearData(); dialog.current?.close() }
      }}>Limpar dados locais</button>
    </div>
  </dialog>
}
