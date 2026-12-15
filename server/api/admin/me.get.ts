export default defineEventHandler(event => {
   setHeader(event, 'cache-control', 'no-store')
   const { id, issuer, provider, name, email } = event.context.principal!
   return { id, issuer, provider, name, email: email ?? null }
})
