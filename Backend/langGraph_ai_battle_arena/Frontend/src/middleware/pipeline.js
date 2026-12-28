/**
 * Composable async middleware runner (Koa/Redux-style onion model).
 * Each middleware receives `(context, next)` and may inspect, transform,
 * short-circuit, retry, or measure downstream execution.
 */
export function composeMiddleware(middlewares = []) {
  return function execute(context, finalHandler) {
    let lastIndex = -1

    async function dispatch(index) {
      if (index <= lastIndex) {
        throw new Error('Middleware next() called multiple times.')
      }
      lastIndex = index

      const fn = index === middlewares.length ? finalHandler : middlewares[index]
      if (!fn) return undefined
      return fn(context, () => dispatch(index + 1))
    }

    return dispatch(0)
  }
}

/**
 * Synchronous middleware runner for state reducer actions.
 * Signature: `(store) => (next) => (action) => result`
 */
export function applyActionMiddleware(rawDispatch, getState, middlewares = []) {
  const storeApi = {
    getState,
    dispatch: (action) => enhancedDispatch(action),
  }

  let enhancedDispatch = rawDispatch
  const chain = middlewares.map((mw) => mw(storeApi))
  enhancedDispatch = chain.reduceRight((next, mw) => mw(next), rawDispatch)

  return enhancedDispatch
}
