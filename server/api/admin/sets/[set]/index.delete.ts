export default defineEventHandler(async event => {
   const valid = validateSetName(getRouterParam(event, 'set') ?? '')
   if (!valid.ok) return problem(event, 400, 'invalid-set-name', 'Invalid set name', valid.reason)

   const body = await readBody<{ confirm?: unknown }>(event).catch(() => undefined)
   if (body?.confirm !== valid.name)
      return problem(event, 400, 'confirmation-required', 'Type the set name to confirm deletion')

   const owner = ownershipId(event.context.principal!)
   try {
      const doc = await readSet(valid.name)
      if (!doc?._etag) return problem(event, 404, 'unknown-set', 'Set not found')
      if (!canManageSet(event.context.principal!, doc))
         return problem(event, 403, 'forbidden', 'Not a member of this set', 'Ask the set owner to add you, or contact a sysadmin.')
      await deleteSet(doc, doc._etag, owner)
      setResponseStatus(event, 204)
      return null
   } catch (e) {
      return repoProblem(event, e)
   }
})
