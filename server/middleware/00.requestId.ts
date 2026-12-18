const
   SANE = /^[\w.:-]{1,64}$/,
   STATIC = /^\/(?:_nuxt|__nuxt|_ipx)\/|\.(?:js|mjs|css|map|ico|png|jpe?g|gif|svg|webp|woff2?|ttf|txt|webmanifest)$/i

export default defineEventHandler(event => {
   const
      incoming = getHeader(event, 'x-request-id'),
      requestId = incoming && SANE.test(incoming) ? incoming : crypto.randomUUID(),
      path = event.path.split('?')[0]!,
      start = performance.now()
   event.context.requestId = requestId
   setHeader(event, 'x-request-id', requestId)
   STATIC.test(path) || event.node.res.once('finish', () => log.debug('request', {
      method: event.method,
      path,
      status: event.node.res.statusCode,
      ms: Math.round(performance.now() - start),
      requestId
   }))
})
