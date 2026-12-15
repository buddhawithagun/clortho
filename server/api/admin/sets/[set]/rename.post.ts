export default defineEventHandler(async event => {
   const valid = validateSetName(getRouterParam(event, 'set') ?? '')
   if (!valid.ok) return problem(event, 400, 'invalid-set-name', 'Invalid set name', valid.reason)

   const
      body = await readBody<{ to?: unknown }>(event).catch(() => undefined),
      to = validateSetName(typeof body?.to === 'string' ? body.to : '')
   if (!to.ok) return problem(event, 400, 'invalid-set-name', 'Invalid new name', to.reason)
   if (to.name === valid.name) return problem(event, 400, 'same-name', 'New name matches the current name')

   try {
      const doc = await readSet(valid.name)
      if (!doc?._etag) return problem(event, 404, 'unknown-set', 'Set not found')
      if (!canManageSet(event.context.principal!, doc))
         return problem(event, 403, 'forbidden', 'Not a member of this set', 'Ask the set owner to add you, or contact a sysadmin.')
      await renameSet(doc, doc._etag, to.name)
      return { setName: to.name }
   } catch (e) {
      return repoProblem(event, e)
   }
})
