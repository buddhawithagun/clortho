export default defineEventHandler(async event => {
   const valid = validateSetName(getRouterParam(event, 'set') ?? '')
   if (!valid.ok) return problem(event, 400, 'invalid-set-name', msg('name.invalid'), valid.reason)
   try {
      const doc = await readSet(valid.name)
      if (!doc) return problem(event, 404, 'unknown-set', msg('sets.notFound'))
      return {
         owner: setOwner(doc),
         admins: doc.admins ?? [],
         canManage: canManageSet(event.context.principal!, doc)
      }
   } catch (e) {
      return repoProblem(event, e)
   }
})
