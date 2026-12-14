import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { createSqliteStore } from '../../server/storage/sqlite'
import { RepoError } from '../../server/utils/repo'

const
   stores: ReturnType<typeof createSqliteStore>[] = [],
   open = (path = ':memory:') => {
      const store = createSqliteStore(path)
      stores.push(store)
      return store
   },
   doc = (setName: string): SetDoc => ({ id: setName, setName, keys: [] })

afterEach(() => stores.splice(0).forEach(store => store.close()))

describe('SQLite storage', () => {
   it('returns undefined for missing sets', async () => {
      await expect(open().readLive('missing')).resolves.toEqual([])
   })

   it('creates sets with etags and rejects duplicates', async () => {
      const store = open()
      await store.createSet(doc('one'))
      expect(await store.readLive('one')).toEqual([{ ...doc('one'), _etag: expect.any(String) }])
      await expect(store.createSet(doc('one'))).rejects.toBeInstanceOf(RepoError)
      await expect(store.createSet(doc('one'))).rejects.toMatchObject({ code: 'conflict' })
   })

   it('rotates etags and rejects stale or missing replacements', async () => {
      const store = open()
      await store.createSet(doc('one'))
      const [first] = await store.readLive('one')
      await store.replaceSet(first!, first!._etag!)
      expect((await store.readLive('one'))[0]!._etag).not.toBe(first!._etag)
      await expect(store.replaceSet(first!, first!._etag!)).rejects.toMatchObject({ code: 'conflict' })
      await expect(store.replaceSet(doc('missing'), 'stale')).rejects.toMatchObject({ code: 'conflict' })
   })

   it('frees a deleted name for reuse under a new id', async () => {
      const store = open()
      await store.createSet(doc('one'))
      const [first] = await store.readLive('one')
      await store.replaceSet({ ...first!, deletedAt: 'now' }, first!._etag!)
      expect(await store.readLive('one')).toEqual([])
      expect((await store.listSets()).sets).toEqual([])
      await store.createSet({ ...doc('one'), id: 'two' })
      expect((await store.readLive('one'))[0]!.id).toBe('two')
      await expect(store.createSet({ ...doc('one'), id: 'three' })).rejects.toMatchObject({ code: 'conflict' })
   })

   it('renames to a free name and rejects a taken one', async () => {
      const store = open()
      await store.createSet(doc('one'))
      await store.createSet(doc('two'))
      const [one] = await store.readLive('one')
      await expect(store.replaceSet({ ...one!, setName: 'two' }, one!._etag!)).rejects.toMatchObject({ code: 'taken' })
      await store.replaceSet({ ...one!, setName: 'uno' }, one!._etag!)
      expect(await store.readLive('one')).toEqual([])
      expect((await store.readLive('uno'))[0]!.id).toBe('one')
   })

   it('paginates without duplicates and handles empty stores', async () => {
      const store = open()
      expect(await store.listSets()).toEqual({ sets: [], continuationToken: undefined })
      for (let i = 0; i < 51; i++) await store.createSet(doc(`set-${String(i).padStart(3, '0')}`))
      const
         first = await store.listSets(),
         second = await store.listSets(first.continuationToken)
      expect(first.sets).toHaveLength(50)
      expect(first.continuationToken).toBeDefined()
      expect(second.sets.map(set => set.setName)).toEqual(['set-050'])
      expect(second.continuationToken).toBeUndefined()
      expect(new Set([...first.sets, ...second.sets].map(set => set.setName)).size).toBe(51)
   })

   it('persists across reopen and rejects stale writes from another connection', async () => {
      const
         directory = mkdtempSync(join(tmpdir(), 'clortho-')),
         path = join(directory, 'nested', 'sets.sqlite')
      try {
         const original = createSqliteStore(path)
         try { await original.createSet(doc('saved')) } finally { original.close() }
         const
            first = open(path),
            second = open(path),
            [saved] = await first.readLive('saved')
         expect(saved!.setName).toBe('saved')
         await second.replaceSet(saved!, saved!._etag!)
         await expect(first.replaceSet(saved!, saved!._etag!)).rejects.toMatchObject({ code: 'conflict' })
      } finally {
         stores.splice(0).forEach(store => store.close())
         rmSync(directory, { recursive: true, force: true })
      }
   })
})