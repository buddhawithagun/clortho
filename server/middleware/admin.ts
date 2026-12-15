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
   const path = event.path.split('?')[0]!
   if (path !== '/api/_auth/session' && !path.startsWith('/admin') && !path.startsWith('/api/admin')) return
   const url = getRequestURL(event, { xForwardedHost: false, xForwardedProto: false })
   if (path === '/api/_auth/session') {
      setHeader(event, 'cache-control', 'no-store')
      if (['GET', 'HEAD'].includes(event.method)) return
      if (getHeader(event, 'origin') !== authOrigin(url))
         return problem(event, 403, 'bad-origin', 'Origin not allowed')
      if (getHeader(event, 'content-type')?.split(';')[0]?.trim().toLowerCase() !== 'application/json')
         return problem(event, 415, 'bad-content-type', 'JSON body required')
      return
   }
   setHeader(event, 'cache-control', 'no-store')
   setHeader(event, 'x-frame-options', 'DENY')
   setHeader(event, 'content-security-policy', CSP)
   setHeader(event, 'strict-transport-security', 'max-age=31536000')

   const
      isApi = path.startsWith('/api/admin'),
      config = authConfig(url),
      session = await getUserSession(event),
      user = sessionPrincipal(session, config)
   if (!user)
      return isApi
         ? problem(event, 401, 'unauthorized', 'Authentication required')
         : sendRedirect(event, '/auth/login')
   if (!isAdmin(user)) return problem(event, 403, 'forbidden', 'Access denied by administrator policy')
   event.context.principal = user

   if (!isApi || !MUTATING.has(event.method)) return

   if (getHeader(event, 'origin') !== authOrigin(url))
      return problem(event, 403, 'bad-origin', 'Origin not allowed')

   const contentType = getHeader(event, 'content-type') ?? ''
   if (contentType.split(';')[0]?.trim().toLowerCase() !== 'application/json')
      return problem(event, 415, 'bad-content-type', 'JSON body required')
})
