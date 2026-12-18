import { randomUUID } from 'node:crypto'

/**
 * Persists public key entries: create the set, or merge under etag with one reread retry.
 * Entries whose kid already exists in the set are dropped. Returns the kids actually added.
 * `note` builds the audit entry from the added kids; it is recorded in the same write.
 */
export const persistEntries = async (
   setName: string,
   entries: KeyEntry[],
   description: string,
   principal: Principal,
   note: (added: string[]) => Omit<AuditEntry, 'at'>
): Promise<string[]> => {
   const existing = await readSet(setName)
   if (!existing) {
      try {
         await createSet(withAudit({
            id: randomUUID(), setName, ...description && { description }, keys: entries,
            owner: { id: ownershipId(principal), name: principal.name, email: principal.email },
            admins: []
         }, note(entries.map(e => e.jwk.kid))))
         return entries.map(e => e.jwk.kid)
      } catch (e) {
         if (!(e instanceof RepoError && e.code === 'conflict')) throw e
      }
   }
   for (let attempt = 0; attempt < 2; attempt++) {
      const doc = existing && attempt === 0 ? existing : await readSet(setName)
      if (!doc?._etag) throw new RepoError('conflict', 'set state could not be read for merge')
      const
         have = new Set(doc.keys.map(k => k.jwk.kid)),
         fresh = entries.filter(e => !have.has(e.jwk.kid))
      if (!fresh.length) return []
      try {
         await replaceSet(withAudit({ ...doc, keys: [...doc.keys, ...fresh] }, note(fresh.map(e => e.jwk.kid))), doc._etag)
         return fresh.map(e => e.jwk.kid)
      } catch (e) {
         if (!(e instanceof RepoError && e.code === 'conflict' && attempt === 0)) throw e
      }
   }
   return []
}
