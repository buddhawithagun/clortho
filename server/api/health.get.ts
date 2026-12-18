export default defineEventHandler(async event => {
   setHeader(event, 'cache-control', 'no-store')
   const start = performance.now()
   try {
      await readLive('__health__')
      return { status: 'ok', storage: 'ok', ms: Math.round(performance.now() - start) }
   } catch (e) {
      log.error('health check failed', { error: e instanceof Error ? e.message : String(e) })
      setResponseStatus(event, 503)
      return { status: 'error', storage: 'error' }
   }
})
