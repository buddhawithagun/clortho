export default defineEventHandler(async event => {
   if (event.context.tokenScope) return problem(event, 403, 'token-scope', msg('errors.tokenScope'))
   const me = ownershipId(event.context.principal!)

   try {
      const doc = await readSet(USER_TOKENS_DOC)
      return {
         tokens: (doc?.tokens ?? [])
            .filter(t => t.ownerId === me)
            .map(({ id, name, createdBy, createdAt, expiresAt, lastUsedAt }) =>
               ({ id, name, createdBy, createdAt, expiresAt, lastUsedAt }))
      }
   } catch (e) {
      return repoProblem(event, e)
   }
})
