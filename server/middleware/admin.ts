import type { H3Event } from 'h3'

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
   ].join('; '),

   isJson = (event: H3Event) =>
      getHeader(event, 'content-type')?.split(';')[0]?.trim().toLowerCase() === 'application/json'

export default defineEventHandler(async event => {
   const path = event.path.split('?')[0]!
   if (path !== '/api/_auth/session' && !path.startsWith('/admin') && !path.startsWith('/api/admin')) return
   const url = getRequestURL(event, { xForwardedHost: false, xForwardedProto: false })
   if (path === '/api/_auth/session') {
      setHeader(event, 'cache-control', 'no-store')
      if (['GET', 'HEAD'].includes(event.method)) return
      if (getHeader(event, 'origin') !== authOrigin(url))
         return problem(event, 403, 'bad-origin', msg('errors.badOrigin'))
      if (!isJson(event)) return problem(event, 415, 'bad-content-type', msg('errors.jsonRequired'))
      return
   }
   setHeader(event, 'cache-control', 'no-store')
   setHeader(event, 'x-frame-options', 'DENY')
   setHeader(event, 'content-security-policy', CSP)
   setHeader(event, 'strict-transport-security', 'max-age=31536000')

   const isApi = path.startsWith('/api/admin')
   if (isApi) {
      const auth = await findTokenPrincipal(event)
      if (auth === null) return problem(event, 401, 'bad-token', msg('errors.badToken'))
      if (auth) {
         const
            { principal, tokenScope, token } = auth,
            denied = await checkTokenCreator(event, auth)
         if (denied) return denied
         if (tokenScope.kind === 'set' && !setTokenAllows(event.method, path, tokenScope.set))
            return problem(event, 403, 'token-scope', msg('errors.tokenScope'))
         Object.assign(event.context, { principal, tokenScope, token })
         return MUTATING.has(event.method) && !isJson(event)
            ? problem(event, 415, 'bad-content-type', msg('errors.jsonRequired'))
            : undefined
      }
   }

   const
      config = authConfig(url),
      session = await getUserSession(event),
      user = sessionPrincipal(session, config)
   if (!user)
      return isApi
         ? problem(event, 401, 'unauthorized', msg('errors.unauthorized'))
         : sendRedirect(event, '/auth/login')
   if (!isAdmin(user)) return problem(event, 403, 'forbidden', msg('errors.policyDenied'))
   event.context.principal = user

   if (!isApi || !MUTATING.has(event.method)) return

   if (getHeader(event, 'origin') !== authOrigin(url))
      return problem(event, 403, 'bad-origin', msg('errors.badOrigin'))

   if (!isJson(event)) return problem(event, 415, 'bad-content-type', msg('errors.jsonRequired'))
})
