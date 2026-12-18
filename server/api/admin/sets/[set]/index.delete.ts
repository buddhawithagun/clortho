export default defineEventHandler(async event => {
   const valid = validateSetName(getRouterParam(event, 'set') ?? '')
   if (!valid.ok) return problem(event, 400, 'invalid-set-name', msg('name.invalid'), valid.reason)

   const body = await readBody<{ confirm?: unknown }>(event).catch(() => undefined)
   if (body?.confirm !== valid.name)
      return problem(event, 400, 'confirmation-required', msg('sets.confirmDelete'))

   const owner = ownershipId(event.context.principal!)
   try {
      const doc = await readOwnSet(valid.name, owner)
      if (!doc?._etag) return problem(event, 404, 'unknown-set', msg('sets.notFound'))
      if (!canManageSet(event.context.principal!, doc))
         return problem(event, 403, 'forbidden', msg('errors.forbidden'), msg('errors.forbiddenHint'))
      await deleteSet(doc, doc._etag, owner)
      audit(event, { set: valid.name, action: 'set.delete', actor: actorOf(event) })
      setResponseStatus(event, 204)
      return null
   } catch (e) {
      return repoProblem(event, e)
   }
})
