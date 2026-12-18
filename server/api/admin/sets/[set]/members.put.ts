export default defineEventHandler(async event => {
   const valid = validateSetName(getRouterParam(event, 'set') ?? '')
   if (!valid.ok) return problem(event, 400, 'invalid-set-name', msg('name.invalid'), valid.reason)

   const body = await readBody<{ admins?: unknown }>(event).catch(() => undefined)
   if (!body || !Array.isArray(body.admins))
      return problem(event, 400, 'invalid-members', msg('members.invalid'))
   const admins = sanitize(body.admins)
   if (admins.length > 20)
      return problem(event, 400, 'invalid-members', msg('members.tooMany'), msg('members.tooManyDetail', { max: 20 }))

   const principal = event.context.principal!
   try {
      for (let attempt = 0; attempt < 2; attempt++) {
         const doc = await readSet(valid.name)
         if (!doc) return problem(event, 404, 'unknown-set', msg('sets.notFound'))
         if (!canManageSet(principal, doc))
            return problem(event, 403, 'forbidden', msg('errors.forbidden'), msg('errors.forbiddenHint'))
         if (!doc._etag) throw new RepoError('conflict', 'set state could not be read for update')
         const
            owner = doc.owner ?? setOwner(doc) ?? undefined,
            label = (r: SetMemberRef) => r.email ?? r.id ?? '',
            before = (doc.admins ?? []).map(label),
            after = admins.map(label),
            added = after.filter(a => !before.includes(a)),
            removed = before.filter(b => !after.includes(b)),
            note = {
               action: 'set.admins',
               actor: actorOf(event),
               detail: [added.length && `+${added.join(',')}`, removed.length && `-${removed.join(',')}`]
                  .filter(Boolean).join(' ')
            },
            updated = withAudit({ ...doc, admins, ...owner && { owner } }, note)
         try {
            await replaceSet(updated, doc._etag)
            audit(event, { set: valid.name, ...note })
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
