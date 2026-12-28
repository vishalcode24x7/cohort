import { useCallback, useEffect, useMemo, useRef } from 'react'
import { createBattleApi } from '../api/battleApi'
import { summarizePrompt } from '../api/validators'
import { ARENA_ACTIONS } from '../state/arenaTypes'
import { useArenaDispatch, useArenaState } from './useArena'

export function useBattleActions(onAfterAppend) {
  const state = useArenaState()
  const dispatch = useArenaDispatch()
  const abortControllerRef = useRef(null)
  const toastTimerRef = useRef(null)

  const showToast = useCallback(
    (type, message) => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
      dispatch({
        type: ARENA_ACTIONS.SET_TOAST,
        payload: { id: Date.now(), type, message },
      })
      toastTimerRef.current = setTimeout(() => {
        dispatch({ type: ARENA_ACTIONS.CLEAR_TOAST })
      }, 3400)
    },
    [dispatch]
  )

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort()
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    }
  }, [])

  const battleApi = useMemo(
    () =>
      createBattleApi({
        onMetric: (metric) => {
          dispatch({
            type: ARENA_ACTIONS.SET_LAST_METRIC,
            payload: {
              durationMs: metric.durationMs,
              mode: metric.mode,
              ok: metric.ok,
            },
          })
        },
      }),
    [dispatch]
  )

  const executeEvaluation = useCallback(
    async ({ battleId, turnId, problem, mode, apiUrl }) => {
      abortControllerRef.current?.abort()
      const controller = new AbortController()
      abortControllerRef.current = controller

      dispatch({ type: ARENA_ACTIONS.SET_SENDING, payload: true })

      try {
        const result = await battleApi.evaluateBattle({
          problem,
          mode,
          apiUrl,
          signal: controller.signal,
          onStageChange: (stage) => {
            dispatch({
              type: ARENA_ACTIONS.UPDATE_TURN,
              payload: { battleId, turnId, patch: { stage } },
            })
          },
        })

        dispatch({
          type: ARENA_ACTIONS.UPDATE_TURN,
          payload: {
            battleId,
            turnId,
            patch: {
              ...result,
              status: 'complete',
              stage: 'complete',
            },
          },
        })

        onAfterAppend?.()
      } catch (error) {
        if (error?.code === 'CANCELLED' || error?.name === 'AbortError') {
          dispatch({
            type: ARENA_ACTIONS.UPDATE_TURN,
            payload: {
              battleId,
              turnId,
              patch: {
                status: 'error',
                error: 'Evaluation was cancelled before completion.',
              },
            },
          })
          showToast('info', 'Evaluation cancelled.')
        } else {
          dispatch({
            type: ARENA_ACTIONS.UPDATE_TURN,
            payload: {
              battleId,
              turnId,
              patch: {
                status: 'error',
                error: `${error?.message || 'Request failed'}. Ensure ${apiUrl} accepts POST JSON { problem } with CORS enabled.`,
              },
            },
          })
          showToast('error', 'Battle evaluation failed. Check the error details.')
        }
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null
        }
        dispatch({ type: ARENA_ACTIONS.SET_SENDING, payload: false })
      }
    },
    [battleApi, dispatch, onAfterAppend, showToast]
  )

  const submitPrompt = useCallback(
    async (overridePrompt) => {
      const trimmed = String(overridePrompt ?? state.promptInput).trim()
      if (!trimmed || state.isSending) return

      dispatch({ type: ARENA_ACTIONS.SET_PROMPT_INPUT, payload: '' })

      const turnId = `turn-${Date.now()}`
      const newTurn = {
        id: turnId,
        problem: trimmed,
        status: 'loading',
        stage: 'generating',
      }

      let targetBattleId = state.activeBattleId
      const exists = state.battles.some((b) => b.id === targetBattleId)

      if (!targetBattleId || !exists) {
        targetBattleId = `battle-${Date.now()}`
        dispatch({
          type: ARENA_ACTIONS.CREATE_BATTLE,
          payload: {
            id: targetBattleId,
            title: summarizePrompt(trimmed),
            createdAt: new Date().toISOString(),
            turns: [newTurn],
          },
        })
      } else {
        dispatch({
          type: ARENA_ACTIONS.ADD_TURN,
          payload: { battleId: targetBattleId, turn: newTurn },
        })
      }

      onAfterAppend?.()

      await executeEvaluation({
        battleId: targetBattleId,
        turnId,
        problem: trimmed,
        mode: state.mode,
        apiUrl: state.apiUrl,
      })
    },
    [
      dispatch,
      executeEvaluation,
      onAfterAppend,
      state.activeBattleId,
      state.apiUrl,
      state.battles,
      state.isSending,
      state.mode,
      state.promptInput,
    ]
  )

  const cancelEvaluation = useCallback(() => {
    abortControllerRef.current?.abort()
  }, [])

  const retryInSampleMode = useCallback(
    async (turnId, problem) => {
      if (!state.activeBattleId) return
      dispatch({
        type: ARENA_ACTIONS.UPDATE_TURN,
        payload: {
          battleId: state.activeBattleId,
          turnId,
          patch: { status: 'loading', stage: 'generating', error: null },
        },
      })
      await executeEvaluation({
        battleId: state.activeBattleId,
        turnId,
        problem,
        mode: 'sample',
        apiUrl: state.apiUrl,
      })
    },
    [dispatch, executeEvaluation, state.activeBattleId, state.apiUrl]
  )

  const createNewBattle = useCallback(() => {
    dispatch({ type: ARENA_ACTIONS.SET_ACTIVE_BATTLE, payload: null })
    dispatch({ type: ARENA_ACTIONS.SET_PROMPT_INPUT, payload: '' })
  }, [dispatch])

  const selectBattle = useCallback(
    (id) => {
      dispatch({ type: ARENA_ACTIONS.SET_ACTIVE_BATTLE, payload: id })
    },
    [dispatch]
  )

  const deleteBattle = useCallback(
    (id) => {
      dispatch({ type: ARENA_ACTIONS.DELETE_BATTLE, payload: id })
      showToast('info', 'Battle removed from history.')
    },
    [dispatch, showToast]
  )

  const setPromptInput = useCallback(
    (value) => dispatch({ type: ARENA_ACTIONS.SET_PROMPT_INPUT, payload: value }),
    [dispatch]
  )

  const setDesktopView = useCallback(
    (view) => dispatch({ type: ARENA_ACTIONS.SET_DESKTOP_VIEW, payload: view }),
    [dispatch]
  )

  const setMobileMenu = useCallback(
    (open) => dispatch({ type: ARENA_ACTIONS.SET_MOBILE_MENU, payload: open }),
    [dispatch]
  )

  const setMode = useCallback(
    (nextMode) => {
      dispatch({ type: ARENA_ACTIONS.SET_MODE, payload: nextMode })
      showToast(
        'info',
        nextMode === 'live' ? 'Switched to Live API mode.' : 'Switched to Sample mode.'
      )
    },
    [dispatch, showToast]
  )

  const setApiUrl = useCallback(
    (url) => dispatch({ type: ARENA_ACTIONS.SET_API_URL, payload: url }),
    [dispatch]
  )

  const dismissToast = useCallback(
    () => dispatch({ type: ARENA_ACTIONS.CLEAR_TOAST }),
    [dispatch]
  )

  return {
    submitPrompt,
    cancelEvaluation,
    retryInSampleMode,
    createNewBattle,
    selectBattle,
    deleteBattle,
    setPromptInput,
    setDesktopView,
    setMobileMenu,
    setMode,
    setApiUrl,
    dismissToast,
    showToast,
  }
}
