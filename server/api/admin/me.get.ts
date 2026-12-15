export default defineEventHandler(event => {
   setHeader(event, 'cache-control', 'no-store')
   const
      principal = event.context.principal!,
      { id, issuer, provider, name, email } = principal
   return { id, issuer, provider, name, email: email ?? null, sysadmin: isSysadmin(principal) }
})
