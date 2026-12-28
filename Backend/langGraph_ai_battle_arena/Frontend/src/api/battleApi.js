import { composeMiddleware } from '../middleware/pipeline'
import {
  createRequestContextMiddleware,
  createRetryMiddleware,
  createTelemetryMiddleware,
  createValidationMiddleware,
} from '../middleware/requestMiddlewares'
import { httpPostJson } from './httpClient'
import { generateSampleBattle } from './sampleData'

const sleep = (ms, signal) =>
  new Promise((resolve, reject) => {
    const id = setTimeout(resolve, ms)
    const onAbort = () => {
      clearTimeout(id)
      const err = new Error('Evaluation cancelled.')
      err.name = 'AbortError'
      reject(err)
    }
    if (signal?.aborted) {
      onAbort()
      return
    }
    signal?.addEventListener('abort', onAbort, { once: true })
  })

/**
 * Unified Battle API running every call (Live or Sample) through the
 * middleware pipeline: context -> telemetry -> validation -> transport.
 */
export function createBattleApi({ onMetric } = {}) {
  const runPipeline = composeMiddleware([
    createRequestContextMiddleware({ defaultTimeoutMs: 120000 }),
    createTelemetryMiddleware({ onMetric }),
    createValidationMiddleware(),
  ])
  const retry = createRetryMiddleware({ maxRetries: 1, baseDelayMs: 450 })

  return {
    async evaluateBattle({ problem, mode = 'sample', apiUrl, signal, onStageChange }) {
      const context = { problem, mode, apiUrl, signal }

      return retry(context, () =>
        runPipeline(context, async (ctx) => {
          if (ctx.mode === 'live') {
            onStageChange?.('generating')
            return httpPostJson(
              ctx.apiUrl,
              { problem: ctx.problem },
              { headers: ctx.headers, timeoutMs: ctx.timeoutMs, signal: ctx.signal }
            )
          }

          // Sample mode mirrors real 2-stage LangGraph execution: solution -> judge_node
          onStageChange?.('generating')
          await sleep(550, ctx.signal)
          onStageChange?.('judging')
          await sleep(600, ctx.signal)
          return generateSampleBattle(ctx.problem)
        })
      )
    },
  }
}

export const defaultBattleApi = createBattleApi()
