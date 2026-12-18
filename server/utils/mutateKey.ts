import type { H3Event } from 'h3'

/** Applies a single-key mutation under etag protection, auditing it as `action`; maps failures to problems. */
export const mutateKey = async (
   event: H3Event,
   setName: string,
   kid: string,
   action: string,
   mutate: (entry: KeyEntry) => { entry: KeyEntry, detail?: string } | { error: string }
) => {
   try {
      const doc = await readSet(setName)
      if (!doc?._etag) return problem(event, 404, 'unknown-set', msg('sets.notFound'))
      if (!canManageSet(event.context.principal!, doc))
         return problem(event, 403, 'forbidden', msg('errors.forbidden'), msg('errors.forbiddenHint'))
      const index = doc.keys.findIndex(k => k.jwk.kid === kid)
      if (index === -1) return problem(event, 404, 'unknown-key', msg('keys.notFound'))
      const result = mutate(doc.keys[index]!)
      if ('error' in result) return problem(event, 409, 'invalid-transition', result.error)
      const
         keys = doc.keys.with(index, result.entry),
         note = { action, actor: actorOf(event), kid, ...result.detail && { detail: result.detail } }
      await replaceSet(withAudit({ ...doc, keys }, note), doc._etag)
      audit(event, { set: setName, ...note })
      return { setName, key: result.entry }
   } catch (e) {
      return repoProblem(event, e)
   }
}
