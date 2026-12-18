import * as cosmos from '../storage/cosmos'
import { createSqliteStore } from '../storage/sqlite'
import { RepoError } from '../storage/errors'

export { RepoError } from '../storage/errors'

/** Maximum number of keys in a set. */
export const MAX_KEYS_PER_SET = 100

/** Exclusive upper bound for a serialized set document. */
export const MAX_DOC_BYTES = 1024 * 1024

/** Reads a set, returning undefined only when it is missing; throws 'duplicate' when a creation race left two. */
export const readSet = async (setName: string): Promise<SetDoc | undefined> => {
   const docs = await store().readLive(setName)
   if (docs.length > 1) throw new RepoError('duplicate', 'set name collision', docs)
   return docs[0]
}

/** Lists one page of sets using the selected store's continuation token, hiding reserved `_` documents. */
export const listSets = async (continuationToken?: string) => {
   const page = await store().listSets(continuationToken)
   return { ...page, sets: page.sets.filter(s => !s.setName.startsWith('_')) }
}

/** Creates a capacity-checked set without overwriting an existing one. */
export const createSet = async (doc: SetDoc): Promise<void> => {
   guardCapacity(doc)
   await store().createSet(doc)
}

/** Replaces a capacity-checked set only if its etag still matches. */
export const replaceSet = async (doc: SetDoc, etag: string): Promise<void> => {
   guardCapacity(doc)
   await store().replaceSet(doc, etag)
}

/** Reads every live record with this name. */
export const readLive = async (setName: string): Promise<SetDoc[]> => store().readLive(setName)

/** Reads a set; during a name collision, returns the copy whose first key this principal created. */
export const readOwnSet = async (setName: string, owner: string): Promise<SetDoc | undefined> =>
   readSet(setName).catch(e => {
      const own = e instanceof RepoError && e.code === 'duplicate' && e.docs.find(d => d.keys[0]?.createdBy === owner)
      if (!own) throw e
      return own
   })

/** Moves a set to an unused name only if its etag still matches. */
export const renameSet = async (doc: SetDoc, etag: string, to: string): Promise<void> => {
   if ((await store().readLive(to)).length) throw new RepoError('taken', msg('name.inUse', { name: to }))
   await store().replaceSet({ ...doc, setName: to }, etag)
}

/** Marks a set deleted only if its etag still matches, freeing its name for reuse. */
export const deleteSet = async (doc: SetDoc, etag: string, by: string): Promise<void> =>
   store().replaceSet({ ...doc, deletedAt: new Date().toISOString(), deletedBy: by }, etag)

let sqlite: ReturnType<typeof createSqliteStore> | undefined

const
   store = () => {
      const driver = process.env.STORAGE_DRIVER ?? (process.env.COSMOS_ENDPOINT ? 'cosmos' : 'sqlite')
      if (driver === 'cosmos') return cosmos
      if (driver !== 'sqlite') throw new Error(`Unsupported STORAGE_DRIVER: ${driver}`)
      return sqlite ??= createSqliteStore(process.env.SQLITE_PATH ?? '.data/clortho.sqlite')
   },
   guardCapacity = (doc: SetDoc) => {
      if (doc.keys.length > MAX_KEYS_PER_SET) throw new RepoError('capacity', msg('sets.tooManyKeys', { max: MAX_KEYS_PER_SET }))
      if (Buffer.byteLength(JSON.stringify(doc)) >= MAX_DOC_BYTES) throw new RepoError('capacity', msg('sets.tooLarge'))
   }
