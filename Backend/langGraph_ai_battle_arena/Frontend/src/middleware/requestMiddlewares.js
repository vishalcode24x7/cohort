import { normalizeBattleResponse } from '../api/validators'

/**
 * Attaches correlation ID, standard JSON headers, and optional AbortSignal timeout.
 */
export function createRequestContextMiddleware({ defaultTimeoutMs = 30000 } = {}) {
  return async function requestContextMiddleware(ctx, next) {
    ctx.requestId =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID().slice(0, 8)
        : String(Date.now())

    ctx.headers = {
      'Content-Type': 'application/json',
      'X-Request-Id': ctx.requestId,
      ...(ctx.headers || {}),
    }

    ctx.timeoutMs = ctx.timeoutMs ?? defaultTimeoutMs
    ctx.startedAt = performance.now()
    return next()
  }
}

/**
 * Records request latency in ms and logs structured telemetry in development.
 */
export function createTelemetryMiddleware({ onMetric } = {}) {
  return async function telemetryMiddleware(ctx, next) {
    try {
      const result = await next()
      const durationMs = Math.round(performance.now() - (ctx.startedAt ?? performance.now()))
      ctx.durationMs = durationMs

      if (import.meta.env.DEV) {
        console.info(`[Arena API] ${ctx.mode.toUpperCase()} #${ctx.requestId} OK (${durationMs}ms)`)
      }

      onMetric?.({ requestId: ctx.requestId, mode: ctx.mode, durationMs, ok: true })
      return result
    } catch (error) {
      const durationMs = Math.round(performance.now() - (ctx.startedAt ?? performance.now()))
      ctx.durationMs = durationMs

      if (import.meta.env.DEV) {
        console.warn(
          `[Arena API] ${ctx.mode.toUpperCase()} #${ctx.requestId} FAIL (${durationMs}ms)`,
          error?.message
        )
      }

      onMetric?.({ requestId: ctx.requestId, mode: ctx.mode, durationMs, ok: false, error })
      throw error
    }
  }
}

/**
 * Retries transient network/5xx errors with exponential backoff (never retries aborts or 4xx).
 */
export function createRetryMiddleware({ maxRetries = 1, baseDelayMs = 450 } = {}) {
  return async function retryMiddleware(ctx, next) {
    let attempt = 0

    while (attempt <= maxRetries) {
      try {
        ctx.attempt = attempt
        return await next()
      } catch (error) {
        const isAbort = error?.name === 'AbortError' || error?.code === 'CANCELLED'
        const isRetryableStatus = error?.status >= 500 || error?.status === 429 || !error?.status
        const canRetry = attempt < maxRetries && !isAbort && isRetryableStatus && ctx.mode === 'live'

        if (!canRetry) throw error

        attempt += 1
        const delay = baseDelayMs * 2 ** (attempt - 1)
        await new Promise((resolve) => setTimeout(resolve, delay))
      }
    }
  }
}

/**
 * Runtime schema guard & normalizer for every battle API payload.
 */
export function createValidationMiddleware() {
  return async function validationMiddleware(ctx, next) {
    const raw = await next()
    const normalized = normalizeBattleResponse(raw, ctx.problem)
    const durationMs = Math.round(performance.now() - (ctx.startedAt ?? performance.now()))

    return {
      ...normalized,
      meta: {
        ...(normalized.meta || {}),
        requestId: ctx.requestId,
        mode: ctx.mode,
        latencyMs: durationMs,
      },
    }
  }
}
