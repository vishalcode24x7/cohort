import { computeVerdict } from '../api/validators'

export function selectActiveBattle(state) {
  return state.battles.find((b) => b.id === state.activeBattleId) ?? null
}

export function selectIsEvaluating(state) {
  if (state.isSending) return true
  const active = selectActiveBattle(state)
  return Boolean(active?.turns.some((t) => t.status === 'loading'))
}

/**
 * Returns the visual energy state for the Three.js WebGL Arena Backdrop:
 * 'idle' | 'generating' | 'judging'
 */
export function selectBackdropStage(state) {
  const active = selectActiveBattle(state)
  const loadingTurn = active?.turns.find((t) => t.status === 'loading')
  if (loadingTurn) {
    return loadingTurn.stage === 'judging' ? 'judging' : 'generating'
  }
  return 'idle'
}

export function selectLastVerdictForBattle(battle) {
  const lastComplete = [...(battle?.turns || [])]
    .reverse()
    .find((t) => t.status === 'complete')
  return lastComplete ? computeVerdict(lastComplete.judge) : null
}
