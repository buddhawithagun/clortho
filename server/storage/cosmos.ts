import { ErrorResponse } from '@azure/cosmos'
import { setContainer } from '../utils/cosmos'
import { RepoError } from './errors'

/** Reads every live record with this name; more than one means a creation race. */
export const readLive = async (setName: string): Promise<SetDoc[]> => {
   const { resources } = await setContainer().items.query<SetDoc>({
      query: 'SELECT * FROM c WHERE c.setName = @name AND NOT IS_DEFINED(c.deletedAt)',
      parameters: [{ name: '@name', value: setName }]
   }).fetchAll()
   return resources
}

/** Lists one page of sets. */
export const listSets = async (continuationToken?: string) => {
   const
      iterator = setContainer().items.query<SetDoc>('SELECT * FROM c WHERE NOT IS_DEFINED(c.deletedAt)', {
         maxItemCount: 50,
         continuationToken
      }),
      { resources, continuationToken: next } = await iterator.fetchNext()
   return { sets: resources ?? [], continuationToken: next }
}

/** Creates a set unless a live set already has its name. */
export const createSet = async (doc: SetDoc): Promise<void> => {
   if ((await readLive(doc.setName)).length) throw new RepoError('conflict', 'set already exists')
   try {
      await setContainer().items.create(doc)
   } catch (e) {
      if (e instanceof ErrorResponse && e.code === 409) throw new RepoError('conflict', 'set already exists')
      throw e
   }
}

/** Replaces a set only if its etag still matches. */
export const replaceSet = async (doc: SetDoc, etag: string): Promise<void> => {
   try {
      await setContainer().item(doc.id, doc.id).replace(doc, { accessCondition: { type: 'IfMatch', condition: etag } })
   } catch (e) {
      if (e instanceof ErrorResponse && (e.code === 412 || e.code === 404)) throw new RepoError('conflict', 'set was modified concurrently')
      throw e
   }
}