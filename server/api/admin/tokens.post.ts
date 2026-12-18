export default defineEventHandler(async event => {
   if (event.context.tokenScope) return problem(event, 403, 'token-scope', msg('errors.tokenScope'))
   const input = await readTokenInput(event)
   if ('status' in input) return input
   const
      principal = event.context.principal!,
      me = ownershipId(principal),
      actor = actorOf(event)

   try {
      const
         doc = await readSet(USER_TOKENS_DOC),
         tokens = doc?.tokens ?? []
      if (tokens.filter(t => t.ownerId === me).length >= MAX_USER_TOKENS)
         return problem(event, 409, 'token-cap', msg('tokens.userCap', { max: MAX_USER_TOKENS }))
      const { token, record } = newToken('user', input.name, actor, undefined, input.expiresAt)
      await saveUserTokens(doc, [...tokens, { ...record, principal, ownerId: me }])
      audit(event, { set: USER_TOKENS_DOC, action: 'token.create', actor, detail: input.name })
      return { id: record.id, token }
   } catch (e) {
      return repoProblem(event, e)
   }
})

const MAX_USER_TOKENS = 10
