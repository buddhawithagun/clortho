const SANE = /^[\w.:-]{1,64}$/

export default defineEventHandler(event => {
   const
      incoming = getHeader(event, 'x-request-id'),
      requestId = incoming && SANE.test(incoming) ? incoming : crypto.randomUUID()
   event.context.requestId = requestId
   setHeader(event, 'x-request-id', requestId)
})
