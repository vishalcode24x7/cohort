import { createContext, useCallback, useEffect, useMemo, useReducer, useRef } from 'react'
import { INITIAL_BATTLES } from '../api/sampleData'
import { applyActionMiddleware } from '../middleware/pipeline'
import { createArenaActionMiddlewares } from '../middleware/actionMiddlewares'
import { arenaReducer, createInitialState } from './arenaReducer'
import { ARENA_MODES, DEFAULT_API_URL, STORAGE_KEYS } from './arenaTypes'

export const ArenaStateContext = createContext(null)
export const ArenaDispatchContext = createContext(null)

function hydrateInitialState() {
  let battles = INITIAL_BATTLES
  let apiUrl = DEFAULT_API_URL
  let mode = ARENA_MODES.LIVE

  try {
    const savedBattles = localStorage.getItem(STORAGE_KEYS.BATTLES)
    if (savedBattles) {
      const parsed = JSON.parse(savedBattles)
      if (Array.isArray(parsed) && parsed.length > 0) {
        battles = parsed
      }
    }
    apiUrl = localStorage.getItem(STORAGE_KEYS.API_URL) || DEFAULT_API_URL
    mode = localStorage.getItem(STORAGE_KEYS.MODE) || ARENA_MODES.LIVE
  } catch {
    // Graceful fallback if localStorage is blocked
  }

  return createInitialState({ battles, mode, apiUrl })
}

export function ArenaProvider({ children }) {
  const [state, rawDispatch] = useReducer(arenaReducer, undefined, hydrateInitialState)
  const stateRef = useRef(state)

  useEffect(() => {
    stateRef.current = state
  }, [state])

  const getState = useCallback(() => stateRef.current, [])

  const enhancedDispatch = useMemo(
    () => applyActionMiddleware(rawDispatch, getState, createArenaActionMiddlewares()),
    [getState]
  )

  return (
    <ArenaStateContext.Provider value={state}>
      <ArenaDispatchContext.Provider value={enhancedDispatch}>
        {children}
      </ArenaDispatchContext.Provider>
    </ArenaStateContext.Provider>
  )
}
