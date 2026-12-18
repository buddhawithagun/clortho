import { GEN_ALGS } from '#shared/algorithms'

export default defineEventHandler(async event => {
   const valid = validateSetName(getRouterParam(event, 'set') ?? '')
   if (!valid.ok) return problem(event, 400, 'invalid-set-name', msg('name.invalid'), valid.reason)

   const body = await readBody<{ alg?: string, description?: unknown }>(event).catch(() => undefined)
   if (!body || !GEN_ALGS.includes(body.alg as Alg))
      return problem(event, 400, 'invalid-alg', msg('keys.invalidAlg'))
   const description = parseDescription(body.description)
   if (description === undefined)
      return problem(event, 400, 'invalid-description', msg('sets.invalidDescription', { max: MAX_DESCRIPTION }))

   const principal = event.context.principal!
   try {
      const existing = await readSet(valid.name)
      if (existing && !canManageSet(principal, existing))
         return problem(event, 403, 'forbidden', msg('errors.forbidden'), msg('errors.forbiddenHint'))
   } catch (e) {
      return repoProblem(event, e)
   }

   const
      { publicJwk, privateJwk, privatePkcs8, kid } = await generateKey(body.alg as Alg),
      entry: KeyEntry = {
         jwk: publicJwk,
         createdAt: new Date().toISOString(),
         createdBy: ownershipId(principal),
         owner: principal.email ?? principal.name,
         ownerName: principal.name
      }

   try {
      const note = { action: 'key.generate', actor: actorOf(event), kid, detail: body.alg }
      await persistEntries(valid.name, [entry], description, principal, () => note)
      audit(event, { set: valid.name, ...note })
      await readSet(valid.name)
   } catch (e) {
      return repoProblem(event, e)
   }
   return { kid, publicJwk, privateJwk, privatePkcs8 }
})
