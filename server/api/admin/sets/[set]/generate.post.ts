import { randomUUID } from 'node:crypto'

export default defineEventHandler(async event => {
   const valid = validateSetName(getRouterParam(event, 'set') ?? '')
   if (!valid.ok) return problem(event, 400, 'invalid-set-name', 'Invalid set name', valid.reason)

   const body = await readBody<{ alg?: string, description?: unknown }>(event).catch(() => undefined)
   if (!body || !APPROVED_ALGS.includes(body.alg as KeyAlg))
      return problem(event, 400, 'invalid-alg', 'Algorithm must be RS256, ES256, or EdDSA')
   const description = parseDescription(body.description)
   if (description === undefined)
      return problem(event, 400, 'invalid-description', `Description must be text up to ${MAX_DESCRIPTION} characters`)

   const
      principal = event.context.principal!,
      { publicJwk, privateJwk, privatePkcs8, kid } = await generateKey(body.alg as KeyAlg),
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
      await persistEntry(valid.name, entry, description, principal)
      await readSet(valid.name)
   } catch (e) {
      return repoProblem(event, e)
   }
   return { kid, publicJwk, privateJwk, privatePkcs8 }
})

/** Persists the SAME generated public key: create the set, or merge under etag with one reread retry. */
const persistEntry = async (setName: string, entry: KeyEntry, description: string, principal: Principal): Promise<void> => {
   const existing = await readSet(setName)
   if (!existing) {
      try {
         return await createSet({
            id: randomUUID(), setName, ...description && { description }, keys: [entry],
            owner: { id: ownershipId(principal), name: principal.name, email: principal.email },
            admins: []
         })
      } catch (e) {
         if (!(e instanceof RepoError && e.code === 'conflict')) throw e
      }
   }
   for (let attempt = 0; attempt < 2; attempt++) {
      const doc = existing && attempt === 0 ? existing : await readSet(setName)
      if (!doc?._etag) throw new RepoError('conflict', 'set state could not be read for merge')
      try {
         return await replaceSet({ ...doc, keys: [...doc.keys, entry] }, doc._etag)
      } catch (e) {
         if (!(e instanceof RepoError && e.code === 'conflict' && attempt === 0)) throw e
      }
   }
}
