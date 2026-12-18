export default defineEventHandler(async event => {
   if (event.context.tokenScope) return problem(event, 403, 'token-scope', msg('errors.tokenScope'))
   const
      valid = validateSetName(getRouterParam(event, 'set') ?? ''),
      id = getRouterParam(event, 'id') ?? ''
   if (!valid.ok) return problem(event, 400, 'invalid-set-name', msg('name.invalid'), valid.reason)

   try {
      const doc = await readSet(valid.name)
      if (!doc?._etag) return problem(event, 404, 'unknown-set', msg('sets.notFound'))
      if (!canManageSet(event.context.principal!, doc))
         return problem(event, 403, 'forbidden', msg('errors.forbidden'), msg('errors.forbiddenHint'))
      const target = doc.tokens?.find(t => t.id === id)
      if (!target) return problem(event, 404, 'unknown-token', msg('tokens.notFound'))
      const note = { action: 'token.revoke', actor: actorOf(event), detail: target.name }
      await replaceSet(withAudit({ ...doc, tokens: doc.tokens!.filter(t => t.id !== id) }, note), doc._etag)
      audit(event, { set: valid.name, ...note })
      setResponseStatus(event, 204)
      return null
   } catch (e) {
      return repoProblem(event, e)
   }
})
