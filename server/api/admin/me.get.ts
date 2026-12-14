export default defineEventHandler(event => {
   setHeader(event, 'cache-control', 'no-store')
   const { oid, name, email } = event.context.principal!
   return { oid, name, email: email ?? null }
})
