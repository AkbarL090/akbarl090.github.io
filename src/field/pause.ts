import { useSyncExternalStore } from 'react'

/** Satu saklar jeda untuk semua latar bergerak, diingat selama tab terbuka. */
const KEY = 'paused'
const listeners = new Set<() => void>()
let paused = false
try { paused = typeof sessionStorage !== 'undefined' && sessionStorage.getItem(KEY) === '1' } catch { /* Penyimpanan diblokir browser. */ }

export const isPaused = () => paused
export function setPaused(value: boolean) {
  paused = value
  try { sessionStorage.setItem(KEY, value ? '1' : '0') } catch { /* Penyimpanan diblokir browser. */ }
  listeners.forEach((listener) => listener())
}
export function onPause(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}
export const usePaused = () => useSyncExternalStore(onPause, isPaused, () => false)
