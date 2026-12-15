export default defineEventHandler(async event => {
   const valid = validateSetName(getRouterParam(event, 'set') ?? '')
   if (!valid.ok) return problem(event, 400, 'invalid-set-name', 'Invalid set name', valid.reason)

   const body = await readBody<{ admins?: unknown }>(event).catch(() => undefined)
   if (!body || !Array.isArray(body.admins))
      return problem(event, 400, 'invalid-members', 'Admins must be an array of member references')
   const admins = sanitize(body.admins)
   if (admins.length > 20)
      return problem(event, 400, 'invalid-members', 'Too many admins', 'A set may have at most 20 admins.')

   const principal = event.context.principal!
   try {
      for (let attempt = 0; attempt < 2; attempt++) {
         const doc = await readSet(valid.name)
         if (!doc) return problem(event, 404, 'unknown-set', 'Set not found')
         if (!canManageSet(principal, doc))
            return problem(event, 403, 'forbidden', 'Not a member of this set', 'Ask the set owner to add you, or contact a sysadmin.')
         if (!doc._etag) throw new RepoError('conflict', 'set state could not be read for update')
         const
            owner = doc.owner ?? setOwner(doc) ?? undefined,
            updated = { ...doc, admins, ...owner && { owner } }
         try {
            await replaceSet(updated, doc._etag)
            return { owner: setOwner(updated), admins, canManage: canManageSet(principal, updated) }
         } catch (e) {
            if (!(e instanceof RepoError && e.code === 'conflict' && attempt === 0)) throw e
         }
      }
   } catch (e) {
      return repoProblem(event, e)
   }
})

const sanitize = (entries: unknown[]): SetMemberRef[] =>
   entries.flatMap(e => {
      if (!e || typeof e !== 'object') return []
      const
         { id, email, name } = e as Record<string, unknown>,
         ref: SetMemberRef = {
            ...typeof id === 'string' && id.trim() && { id: id.trim() },
            ...typeof email === 'string' && email.trim() && { email: email.trim().toLowerCase() },
            ...typeof name === 'string' && name.trim() && { name: name.trim() }
         }
      return ref.id || ref.email ? [ref] : []
   })
