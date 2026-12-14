const
   MUTATING = new Set(['POST', 'PUT', 'PATCH', 'DELETE']),
   CSP = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "frame-ancestors 'none'",
      ...import.meta.dev
         ? ["connect-src 'self' ws: wss: http://localhost:* http://127.0.0.1:*", "img-src 'self' data:"]
         : []
   ].join('; ')

export default defineEventHandler(async event => {
   const path = event.path
   if (!path.startsWith('/admin') && !path.startsWith('/api/admin')) return

   setHeader(event, 'cache-control', 'no-store')
   setHeader(event, 'x-frame-options', 'DENY')
   setHeader(event, 'content-security-policy', CSP)
   setHeader(event, 'strict-transport-security', 'max-age=31536000')

   const
      isApi = path.startsWith('/api/admin'),
      { user } = await getUserSession(event)
   if (!user)
      return isApi
         ? problem(event, 401, 'unauthorized', 'Authentication required')
         : sendRedirect(event, '/auth/microsoft')
   event.context.principal = user

   if (!isApi || !MUTATING.has(event.method)) return

   const
      origin = getHeader(event, 'origin'),
      allowed = process.env.ADMIN_ORIGIN?.trim()
   if (!allowed || origin !== allowed)
      return problem(event, 403, 'bad-origin', 'Origin not allowed')

   const contentType = getHeader(event, 'content-type') ?? ''
   if (!contentType.startsWith('application/json'))
      return problem(event, 415, 'bad-content-type', 'JSON body required')
})
