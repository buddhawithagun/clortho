export default defineEventHandler(async event => {
   if (event.context.tokenScope) return problem(event, 403, 'token-scope', msg('errors.tokenScope'))
   const valid = validateSetName(getRouterParam(event, 'set') ?? '')
   if (!valid.ok) return problem(event, 400, 'invalid-set-name', msg('name.invalid'), valid.reason)
   const input = await readTokenInput(event)
   if ('status' in input) return input

   try {
      const doc = await readSet(valid.name)
      if (!doc?._etag) return problem(event, 404, 'unknown-set', msg('sets.notFound'))
      const principal = event.context.principal!
      if (!canManageSet(principal, doc))
         return problem(event, 403, 'forbidden', msg('errors.forbidden'), msg('errors.forbiddenHint'))
      if ((doc.tokens?.length ?? 0) >= MAX_SET_TOKENS)
         return problem(event, 409, 'token-cap', msg('tokens.setCap', { max: MAX_SET_TOKENS }))
      const
         actor = actorOf(event),
         { token, record } = newToken('set', input.name, actor, valid.name, input.expiresAt),
         note = { action: 'token.create', actor, detail: input.name }
      await replaceSet(withAudit({
         ...doc, tokens: [...doc.tokens ?? [], { ...record, principal, ownerId: ownershipId(principal) }]
      }, note), doc._etag)
      audit(event, { set: valid.name, ...note })
      return { id: record.id, token }
   } catch (e) {
      return repoProblem(event, e)
   }
})

const MAX_SET_TOKENS = 20
