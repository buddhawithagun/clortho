export default defineEventHandler(async event => {
   const valid = validateSetName(getRouterParam(event, 'set') ?? '')
   if (!valid.ok) return problem(event, 400, 'invalid-set-name', 'Invalid set name', valid.reason)

   const
      body = await readBody<{ to?: unknown }>(event).catch(() => undefined),
      to = validateSetName(typeof body?.to === 'string' ? body.to : '')
   if (!to.ok) return problem(event, 400, 'invalid-set-name', 'Invalid new name', to.reason)
   if (to.name === valid.name) return problem(event, 400, 'same-name', 'New name matches the current name')

   try {
      const doc = await readOwnSet(valid.name, ownershipId(event.context.principal!))
      if (!doc?._etag) return problem(event, 404, 'unknown-set', 'Set not found')
      await renameSet(doc, doc._etag, to.name)
      return { setName: to.name }
   } catch (e) {
      return repoProblem(event, e)
   }
})
