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
      const { description: _, ...rest } = doc
      await replaceSet(description ? { ...rest, description } : rest, doc._etag)
      return { setName: valid.name, description }
   } catch (e) {
      return repoProblem(event, e)
   }
})
