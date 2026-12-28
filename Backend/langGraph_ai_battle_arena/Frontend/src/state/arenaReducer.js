import { ARENA_ACTIONS, ARENA_MODES, DEFAULT_API_URL, DESKTOP_VIEWS } from './arenaTypes'

export function createInitialState({ battles, mode, apiUrl }) {
  return {
    battles,
    activeBattleId: battles[0]?.id ?? null,
    promptInput: '',
    desktopView: DESKTOP_VIEWS.SPLIT,
    mobileMenuOpen: false,
    mode: mode === ARENA_MODES.SAMPLE ? ARENA_MODES.SAMPLE : ARENA_MODES.LIVE,
    apiUrl: apiUrl || DEFAULT_API_URL,
    isSending: false,
    toast: null, // { id, type: 'info' | 'success' | 'error', message }
    lastMetric: null, // { durationMs, mode, ok }
  }
}

export function arenaReducer(state, action) {
  switch (action.type) {
    case ARENA_ACTIONS.SET_ACTIVE_BATTLE:
      return { ...state, activeBattleId: action.payload }

    case ARENA_ACTIONS.CREATE_BATTLE:
      return {
        ...state,
        battles: [action.payload, ...state.battles],
        activeBattleId: action.payload.id,
      }

    case ARENA_ACTIONS.DELETE_BATTLE: {
      const nextBattles = state.battles.filter((b) => b.id !== action.payload)
      const nextActiveId =
        state.activeBattleId === action.payload
          ? nextBattles[0]?.id ?? null
          : state.activeBattleId
      return {
        ...state,
        battles: nextBattles,
        activeBattleId: nextActiveId,
      }
    }

    case ARENA_ACTIONS.ADD_TURN: {
      const { battleId, turn } = action.payload
      return {
        ...state,
        battles: state.battles.map((battle) =>
          battle.id === battleId ? { ...battle, turns: [...battle.turns, turn] } : battle
        ),
      }
    }

    case ARENA_ACTIONS.UPDATE_TURN: {
      const { battleId, turnId, patch } = action.payload
      return {
        ...state,
        battles: state.battles.map((battle) => {
          if (battle.id !== battleId) return battle
          return {
            ...battle,
            turns: battle.turns.map((turn) => {
              if (turn.id !== turnId) return turn
              return typeof patch === 'function' ? patch(turn) : { ...turn, ...patch }
            }),
          }
        }),
      }
    }

    case ARENA_ACTIONS.SET_PROMPT_INPUT:
      return { ...state, promptInput: action.payload }

    case ARENA_ACTIONS.SET_DESKTOP_VIEW:
      return { ...state, desktopView: action.payload }

    case ARENA_ACTIONS.SET_MOBILE_MENU:
      return { ...state, mobileMenuOpen: Boolean(action.payload) }

    case ARENA_ACTIONS.SET_MODE:
      return { ...state, mode: action.payload }

    case ARENA_ACTIONS.SET_API_URL:
      return { ...state, apiUrl: action.payload }

    case ARENA_ACTIONS.SET_SENDING:
      return { ...state, isSending: Boolean(action.payload) }

    case ARENA_ACTIONS.SET_TOAST:
      return { ...state, toast: action.payload }

    case ARENA_ACTIONS.CLEAR_TOAST:
      return { ...state, toast: null }

    case ARENA_ACTIONS.SET_LAST_METRIC:
      return { ...state, lastMetric: action.payload }

    default:
      return state
  }
}
