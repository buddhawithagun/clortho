export default defineEventHandler(async event => {
   const valid = validateSetName(getRouterParam(event, 'set') ?? '')
   if (!valid.ok) return problem(event, 400, 'invalid-set-name', 'Invalid set name', valid.reason)

   const body = await readBody<{ confirm?: unknown }>(event).catch(() => undefined)
   if (body?.confirm !== valid.name)
      return problem(event, 400, 'confirmation-required', 'Type the set name to confirm deletion')

   const { oid } = event.context.principal!
   try {
      const doc = await readOwnSet(valid.name, oid)
      if (!doc?._etag) return problem(event, 404, 'unknown-set', 'Set not found')
      await deleteSet(doc, doc._etag, oid)
      setResponseStatus(event, 204)
      return null
   } catch (e) {
      return repoProblem(event, e)
   }
})
