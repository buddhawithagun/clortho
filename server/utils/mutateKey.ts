import type { H3Event } from 'h3'

/** Applies a single-key mutation under etag protection; maps repo/validation failures to problems. */
export const mutateKey = async (
   event: H3Event,
   setName: string,
   kid: string,
   mutate: (entry: KeyEntry) => { entry: KeyEntry } | { error: string }
) => {
   try {
      const doc = await readSet(setName)
      if (!doc?._etag) return problem(event, 404, 'unknown-set', 'Set not found')
      if (!canManageSet(event.context.principal!, doc))
         return problem(event, 403, 'forbidden', 'Not a member of this set', 'Ask the set owner to add you, or contact a sysadmin.')
      const index = doc.keys.findIndex(k => k.jwk.kid === kid)
      if (index === -1) return problem(event, 404, 'unknown-key', 'Key not found')
      const result = mutate(doc.keys[index]!)
      if ('error' in result) return problem(event, 409, 'invalid-transition', result.error)
      const keys = doc.keys.with(index, result.entry)
      await replaceSet({ ...doc, keys }, doc._etag)
      return { setName, key: result.entry }
   } catch (e) {
      return repoProblem(event, e)
   }
}
