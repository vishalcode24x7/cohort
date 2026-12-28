import { ARENA_ACTIONS, STORAGE_KEYS } from '../state/arenaTypes'

/**
 * Logs state transitions in development mode.
 */
export function loggerMiddleware() {
  return (next) => (action) => {
    if (import.meta.env.DEV) {
      console.debug(`[Arena Action] ${action.type}`, action.payload ?? '')
    }
    return next(action)
  }
}

/**
 * Sanitizes incoming action payloads (e.g. trimming prompt & validating API URL).
 */
export function sanitizeMiddleware() {
  return (next) => (action) => {
    if (action.type === ARENA_ACTIONS.SET_PROMPT_INPUT) {
      return next({
        ...action,
        payload: typeof action.payload === 'string' ? action.payload : '',
      })
    }

    if (action.type === ARENA_ACTIONS.SET_API_URL) {
      const cleaned = String(action.payload ?? '').trim()
      return next({ ...action, payload: cleaned })
    }

    return next(action)
  }
}

const PERSIST_TRIGGER_ACTIONS = new Set([
  ARENA_ACTIONS.CREATE_BATTLE,
  ARENA_ACTIONS.ADD_TURN,
  ARENA_ACTIONS.UPDATE_TURN,
  ARENA_ACTIONS.DELETE_BATTLE,
  ARENA_ACTIONS.SET_API_URL,
  ARENA_ACTIONS.SET_MODE,
])

/**
 * Automatically persists battles, API endpoint, and mode to localStorage after mutations.
 */
export function persistenceMiddleware(store) {
  return (next) => (action) => {
    const result = next(action)

    if (PERSIST_TRIGGER_ACTIONS.has(action.type)) {
      queueMicrotask(() => {
        try {
          const state = store.getState()
          // Only persist completed or error turns (never stuck loading turns)
          const serializableBattles = state.battles.map((battle) => ({
            ...battle,
            turns: battle.turns.filter((t) => t.status !== 'loading'),
          }))
          localStorage.setItem(STORAGE_KEYS.BATTLES, JSON.stringify(serializableBattles))
          localStorage.setItem(STORAGE_KEYS.API_URL, state.apiUrl)
          localStorage.setItem(STORAGE_KEYS.MODE, state.mode)
        } catch {
          // Storage quota or privacy mode fallback
        }
      })
    }

    return result
  }
}

export function createArenaActionMiddlewares() {
  return [sanitizeMiddleware, loggerMiddleware, persistenceMiddleware]
}
