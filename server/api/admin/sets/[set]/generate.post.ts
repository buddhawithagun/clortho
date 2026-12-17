export default defineEventHandler(async event => {
   const valid = validateSetName(getRouterParam(event, 'set') ?? '')
   if (!valid.ok) return problem(event, 400, 'invalid-set-name', 'Invalid set name', valid.reason)

   const body = await readBody<{ alg?: string, description?: unknown }>(event).catch(() => undefined)
   if (!body || !APPROVED_ALGS.includes(body.alg as GenAlg))
      return problem(event, 400, 'invalid-alg', 'Algorithm must be RS256, ES256, or EdDSA')
   const description = parseDescription(body.description)
   if (description === undefined)
      return problem(event, 400, 'invalid-description', `Description must be text up to ${MAX_DESCRIPTION} characters`)

   const
      principal = event.context.principal!,
      { publicJwk, privateJwk, privatePkcs8, kid } = await generateKey(body.alg as GenAlg),
      entry: KeyEntry = {
         jwk: publicJwk,
         createdAt: new Date().toISOString(),
         createdBy: ownershipId(principal),
         owner: principal.email ?? principal.name,
         ownerName: principal.name
      }

   try {
      const existing = await readSet(valid.name)
      if (existing && !canManageSet(principal, existing))
         return problem(event, 403, 'forbidden', 'Not a member of this set', 'Ask the set owner to add you, or contact a sysadmin.')
      await persistEntries(valid.name, [entry], description, principal)
      await readSet(valid.name)
   } catch (e) {
      return repoProblem(event, e)
   }
   return { kid, publicJwk, privateJwk, privatePkcs8 }
})
