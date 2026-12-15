export default defineEventHandler(event => {
   setHeader(event, 'cache-control', 'no-store')
   const config = authConfig(getRequestURL(event, { xForwardedHost: false, xForwardedProto: false }))
   return sendRedirect(event, `/auth/${config.provider}`)
})