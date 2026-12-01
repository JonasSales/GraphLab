import { useEffect } from 'react'
import { useLab } from '../store/lab'

export function usePlayback(lab = useLab) {
  const playback = lab(state => state.playback)
  const speed = lab(state => state.speed)
  const tick = lab(state => state.tick)
  const pause = lab(state => state.pause)
  useEffect(() => {
    if (playback !== 'playing') return
    const interval = window.setInterval(tick, 900 / speed)
    return () => window.clearInterval(interval)
  }, [playback, speed, tick])

  useEffect(() => () => pause(), [pause])
}
