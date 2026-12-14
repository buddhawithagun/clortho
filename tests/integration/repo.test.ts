import { beforeAll, describe, expect, it } from 'vitest'
import { createSet, listSets, readSet, replaceSet, RepoError } from '../../server/utils/repo'

const
   suffix = Date.now().toString(36),
   name = (n: string) => `it-${n}-${suffix}`,
   doc = (setName: string, keys: KeyEntry[] = []): SetDoc => ({ id: setName, setName, keys }),
   entry = (kid: string): KeyEntry => ({
      jwk: { kty: 'EC', kid, use: 'sig', alg: 'ES256' },
      createdAt: new Date().toISOString(),
      createdBy: 'test',
      owner: 'test@example.com'
   })

describe('repo vs emulator', () => {
   beforeAll(() => {
      if (!process.env.COSMOS_ENDPOINT) throw new Error('COSMOS_ENDPOINT required for integration tests')
   })

   it('unknown set reads as undefined (confirmed 404, not outage)', async () => {
      expect(await readSet(name('missing'))).toBeUndefined()
   })

   it('create then read round-trips with an etag', async () => {
      const setName = name('rt')
      await createSet(doc(setName, [entry('k1')]))
      const read = await readSet(setName)
      expect(read?._etag).toBeTruthy()
      expect(read?.keys[0]?.jwk.kid).toBe('k1')
   })

   it('duplicate create conflicts', async () => {
      const setName = name('dup')
      await createSet(doc(setName))
      await expect(createSet(doc(setName))).rejects.toMatchObject({ code: 'conflict' })
   })

   it('fresh etag replace succeeds and changes the etag; stale etag conflicts without mutating', async () => {
      const setName = name('etag')
      await createSet(doc(setName, [entry('k1')]))
      const first = await readSet(setName)
      await replaceSet({ ...first!, keys: [...first!.keys, entry('k2')] }, first!._etag!)
      const second = await readSet(setName)
      expect(second!._etag).not.toBe(first!._etag)
      await expect(replaceSet({ ...first!, keys: [] }, first!._etag!)).rejects.toMatchObject({ code: 'conflict' })
      expect((await readSet(setName))!.keys).toHaveLength(2)
   })

   it('two concurrent replaces: exactly one winner', async () => {
      const setName = name('race')
      await createSet(doc(setName))
      const base = await readSet(setName)
      const results = await Promise.allSettled([
         replaceSet({ ...base!, keys: [entry('a')] }, base!._etag!),
         replaceSet({ ...base!, keys: [entry('b')] }, base!._etag!)
      ])
      const wins = results.filter(r => r.status === 'fulfilled')
      expect(wins).toHaveLength(1)
      expect((await readSet(setName))!.keys).toHaveLength(1)
   })

   it('capacity guard rejects oversized key arrays', async () => {
      const keys = Array.from({ length: 101 }, (_, i) => entry(`k${i}`))
      await expect(createSet(doc(name('cap'), keys))).rejects.toMatchObject({ code: 'capacity' })
   })

   it('listSets pages with continuation tokens', async () => {
      const { sets, continuationToken } = await listSets()
      expect(Array.isArray(sets)).toBe(true)
      continuationToken && expect(typeof continuationToken).toBe('string')
   })
})
