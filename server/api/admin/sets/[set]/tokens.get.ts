export default defineEventHandler(async event => {
   if (event.context.tokenScope) return problem(event, 403, 'token-scope', msg('errors.tokenScope'))
   const valid = validateSetName(getRouterParam(event, 'set') ?? '')
   if (!valid.ok) return problem(event, 400, 'invalid-set-name', msg('name.invalid'), valid.reason)

   try {
      const doc = await readSet(valid.name)
      if (!doc) return problem(event, 404, 'unknown-set', msg('sets.notFound'))
      if (!canManageSet(event.context.principal!, doc))
         return problem(event, 403, 'forbidden', msg('errors.forbidden'), msg('errors.forbiddenHint'))
      return {
         tokens: (doc.tokens ?? []).map(({ id, name, createdBy, createdAt, expiresAt, lastUsedAt }) =>
            ({ id, name, createdBy, createdAt, expiresAt, lastUsedAt }))
      }
   } catch (e) {
      return repoProblem(event, e)
   }
})
