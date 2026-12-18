export default defineEventHandler(async event => {
   const valid = validateSetName(getRouterParam(event, 'set') ?? '')
   if (!valid.ok) return problem(event, 400, 'invalid-set-name', msg('name.invalid'), valid.reason)
   try {
      const doc = await readSet(valid.name)
      if (!doc) return problem(event, 404, 'unknown-set', msg('sets.notFound'))
      const now = new Date()
      return {
         setName: doc.setName,
         description: doc.description ?? '',
         keys: doc.keys.map(k => ({ ...k, lifecycle: lifecycleAt(k, now), served: isServedAt(k, now) })),
         owner: setOwner(doc),
         admins: doc.admins ?? [],
         canManage: canManageSet(event.context.principal!, doc)
      }
   } catch (e) {
      return repoProblem(event, e)
   }
})
