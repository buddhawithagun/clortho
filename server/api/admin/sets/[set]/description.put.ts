export default defineEventHandler(async event => {
   const valid = validateSetName(getRouterParam(event, 'set') ?? '')
   if (!valid.ok) return problem(event, 400, 'invalid-set-name', 'Invalid set name', valid.reason)

   const
      body = await readBody<{ description?: unknown }>(event).catch(() => undefined),
      description = parseDescription(body?.description)
   if (description === undefined)
      return problem(event, 400, 'invalid-description', `Description must be text up to ${MAX_DESCRIPTION} characters`)

   try {
      const doc = await readSet(valid.name)
      if (!doc?._etag) return problem(event, 404, 'unknown-set', 'Set not found')
      if (!canManageSet(event.context.principal!, doc))
         return problem(event, 403, 'forbidden', 'Not a member of this set', 'Ask the set owner to add you, or contact a sysadmin.')
      const { description: _, ...rest } = doc
      await replaceSet(description ? { ...rest, description } : rest, doc._etag)
      return { setName: valid.name, description }
   } catch (e) {
      return repoProblem(event, e)
   }
})
