export class ApiError extends Error {
  constructor(message, { status = 0, code = 'API_ERROR', details = null } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

/**
 * Low-level HTTP transport with combined caller abort + timeout controller.
 */
export async function httpPostJson(url, body, { headers = {}, timeoutMs = 30000, signal } = {}) {
  const timeoutController = new AbortController()
  const timerId = setTimeout(() => timeoutController.abort(), timeoutMs)

  const handleExternalAbort = () => timeoutController.abort()
  signal?.addEventListener('abort', handleExternalAbort, { once: true })

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body),
      signal: timeoutController.signal,
    })

    if (!response.ok) {
      let details = null
      try {
        details = await response.json()
      } catch {
        details = null
      }
      const message =
        typeof details?.error === 'string'
          ? details.error
          : `Server responded with HTTP ${response.status}`
      throw new ApiError(message, {
        status: response.status,
        code: 'HTTP_ERROR',
        details,
      })
    }

    return await response.json()
  } catch (error) {
    if (error instanceof ApiError) throw error
    if (error?.name === 'AbortError') {
      const wasUserCancel = Boolean(signal?.aborted)
      throw new ApiError(wasUserCancel ? 'Evaluation cancelled.' : 'Request timed out.', {
        code: wasUserCancel ? 'CANCELLED' : 'TIMEOUT',
      })
    }
    throw new ApiError(error?.message || 'Network request failed.', {
      code: 'NETWORK_ERROR',
    })
  } finally {
    clearTimeout(timerId)
    signal?.removeEventListener('abort', handleExternalAbort)
  }
}
