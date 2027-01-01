import { useContext } from 'react'
import { ArenaDispatchContext, ArenaStateContext } from '../state/arenaContextObject'

export function useArenaState() {
  const ctx = useContext(ArenaStateContext)
  if (!ctx) {
    throw new Error('useArenaState must be used within an <ArenaProvider>.')
  }
  return ctx
}

export function useArenaDispatch() {
  const ctx = useContext(ArenaDispatchContext)
  if (!ctx) {
    throw new Error('useArenaDispatch must be used within an <ArenaProvider>.')
  }
  return ctx
}

export function useArenaSelector(selector) {
  const state = useArenaState()
  return selector(state)
}
