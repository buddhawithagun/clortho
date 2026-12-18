import type { H3Event } from 'h3'

/** Who created a record: the first key's creator. */
export const creatorOf = (doc: SetDoc) => doc.keys[0] ?? { createdBy: '', owner: 'unknown', createdAt: '' }

/** Maps a storage failure to a problem response, naming the other party on a name collision. */
export const repoProblem = (event: H3Event, e: unknown) => {
   if (!(e instanceof RepoError)) return problem(event, 503, 'storage-unavailable', msg('errors.storageUnavailable'))
   if (e.code === 'capacity') return problem(event, 409, 'capacity', e.message)
   if (e.code === 'taken') return problem(event, 409, 'name-taken', msg('name.taken'), e.message)
   if (e.code === 'conflict') return problem(event, 409, 'conflict', msg('errors.conflict'))
   const
      me = event.context.principal && ownershipId(event.context.principal),
      others = e.docs.map(creatorOf).filter(c => c.createdBy !== me),
      names = others.map(c => `${c.owner} (${new Date(c.createdAt).toLocaleString()})`).join(msg('sets.collisionJoin')),
      mine = others.length < e.docs.length
   return problem(event, 409, 'name-collision', msg('sets.collision'),
      msg(mine ? 'sets.collisionMine' : 'sets.collisionOthers', { names }))
}
