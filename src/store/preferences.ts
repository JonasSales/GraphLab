import { create } from 'zustand'
import { useLab } from './lab'
import { clearStorage, defaultPreferences, emptyProgress, readPreferences, readProgress, save } from './storage'
import type { Preferences, Progress } from './storage'

interface UserState {
  preferences: Preferences
  progress: Progress
  setPreferences: (values: Partial<Preferences>) => void
  complete: (group: keyof Progress, id: string) => void
  clearData: () => void
}
export const usePreferences = create<UserState>((set, get) => ({
  preferences: readPreferences(), progress: readProgress(),
  setPreferences: values => {
    const preferences = { ...get().preferences, ...values }
    save('settings', preferences)
    set({ preferences })
  },
  complete: (group, id) => {
    const current = get().progress
    if (current[group].includes(id)) return
    const progress = { ...current, [group]: [...current[group], id] }
    save('progress', progress)
    set({ progress })
  },
  clearData: () => {
    clearStorage()
    useLab.getState().resetLocal()
    set({ preferences: { ...defaultPreferences }, progress: emptyProgress() })
  },
}))
