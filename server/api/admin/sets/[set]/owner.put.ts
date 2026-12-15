export default defineEventHandler(async event => {
   const valid = validateSetName(getRouterParam(event, 'set') ?? '')
   if (!valid.ok) return problem(event, 400, 'invalid-set-name', 'Invalid set name', valid.reason)

   const body = await readBody<{ id?: unknown, email?: unknown, name?: unknown }>(event).catch(() => undefined)
   if (!body || typeof body !== 'object')
      return problem(event, 400, 'invalid-owner', 'Owner must be a member reference')
   const
      id = typeof body.id === 'string' ? body.id.trim() : undefined,
      email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : undefined,
      name = typeof body.name === 'string' ? body.name.trim() : undefined
   if (!id && !email)
      return problem(event, 400, 'invalid-owner', 'Owner requires an id or email')

   const principal = event.context.principal!
   try {
      for (let attempt = 0; attempt < 2; attempt++) {
         const doc = await readSet(valid.name)
         if (!doc) return problem(event, 404, 'unknown-set', 'Set not found')
         if (!isSetOwner(principal, doc))
            return problem(event, 403, 'forbidden', 'Only the owner can transfer ownership', 'Ask the current owner or a sysadmin.')
         if (!doc._etag) throw new RepoError('conflict', 'set state could not be read for update')
         const
            previous = setOwner(doc),
            owner: SetMember = { id: id ?? '', name: name ?? email ?? id!, ...email && { email } },
            same = (a: SetMemberRef, b: SetMemberRef) => Boolean(
               a.id && b.id && a.id === b.id ||
               a.email && b.email && a.email.toLowerCase() === b.email.toLowerCase()),
            kept = (doc.admins ?? []).filter(ref => !same(ref, owner)),
            demoted = previous && !same(owner, previous) && !kept.some(ref => same(ref, previous)),
            admins = demoted ? [...kept, previous] : kept,
            updated = { ...doc, owner, admins }
         try {
            await replaceSet(updated, doc._etag)
            return { owner, admins, canManage: canManageSet(principal, updated) }
         } catch (e) {
            if (!(e instanceof RepoError && e.code === 'conflict' && attempt === 0)) throw e
         }
      }
   } catch (e) {
      return repoProblem(event, e)
   }
})
