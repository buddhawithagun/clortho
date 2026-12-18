export default defineEventHandler(async event => {
   const valid = validateSetName(getRouterParam(event, 'set') ?? '')
   if (!valid.ok) return problem(event, 400, 'invalid-set-name', msg('name.invalid'), valid.reason)

   const
      body = await readBody<{ description?: unknown }>(event).catch(() => undefined),
      description = parseDescription(body?.description)
   if (description === undefined)
      return problem(event, 400, 'invalid-description', msg('sets.invalidDescription', { max: MAX_DESCRIPTION }))

   try {
      const doc = await readSet(valid.name)
      if (!doc?._etag) return problem(event, 404, 'unknown-set', msg('sets.notFound'))
      if (!canManageSet(event.context.principal!, doc))
         return problem(event, 403, 'forbidden', msg('errors.forbidden'), msg('errors.forbiddenHint'))
      const
         { description: _, ...rest } = doc,
         note = { action: 'set.description', actor: actorOf(event) }
      await replaceSet(withAudit(description ? { ...rest, description } : rest, note), doc._etag)
      audit(event, { set: valid.name, ...note })
      return { setName: valid.name, description }
   } catch (e) {
      return repoProblem(event, e)
   }
})
