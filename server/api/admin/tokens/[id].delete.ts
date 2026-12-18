export default defineEventHandler(async event => {
   if (event.context.tokenScope) return problem(event, 403, 'token-scope', msg('errors.tokenScope'))
   const
      id = getRouterParam(event, 'id') ?? '',
      me = ownershipId(event.context.principal!)

   try {
      const
         doc = await readSet(USER_TOKENS_DOC),
         target = doc?.tokens?.find(t => t.id === id && t.ownerId === me)
      if (!doc || !target) return problem(event, 404, 'unknown-token', msg('tokens.notFound'))
      await saveUserTokens(doc, doc.tokens!.filter(t => t.id !== id))
      audit(event, { set: USER_TOKENS_DOC, action: 'token.revoke', actor: actorOf(event), detail: target.name })
      setResponseStatus(event, 204)
      return null
   } catch (e) {
      return repoProblem(event, e)
   }
})
