export default defineEventHandler(async event => {
   const valid = validateSetName(getRouterParam(event, 'set') ?? '')
   if (!valid.ok) return problem(event, 400, 'invalid-set-name', msg('name.invalid'), valid.reason)

   const
      body = await readBody<{ to?: unknown }>(event).catch(() => undefined),
      to = validateSetName(typeof body?.to === 'string' ? body.to : '')
   if (!to.ok) return problem(event, 400, 'invalid-set-name', msg('name.invalidNew'), to.reason)
   if (to.name === valid.name) return problem(event, 400, 'same-name', msg('name.same'))

   try {
      const doc = await readOwnSet(valid.name, ownershipId(event.context.principal!))
      if (!doc?._etag) return problem(event, 404, 'unknown-set', msg('sets.notFound'))
      if (!canManageSet(event.context.principal!, doc))
         return problem(event, 403, 'forbidden', msg('errors.forbidden'), msg('errors.forbiddenHint'))
      const note = { action: 'set.rename', actor: actorOf(event), detail: `${valid.name}→${to.name}` }
      await renameSet(withAudit(doc, note), doc._etag, to.name)
      audit(event, { set: to.name, ...note })
      return { setName: to.name }
   } catch (e) {
      return repoProblem(event, e)
   }
})
