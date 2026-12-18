import { randomUUID } from 'node:crypto'

/** Writes the user token list: creates the reserved doc on first write, else replaces it under etag. */
export const saveUserTokens = async (doc: SetDoc | undefined, tokens: ApiToken[]): Promise<void> =>
   doc?._etag
      ? replaceSet({ ...doc, tokens }, doc._etag)
      : createSet({ id: randomUUID(), setName: USER_TOKENS_DOC, keys: [], tokens })

/** Records a principal's latest sign-in identity on the reserved token doc, keyed by ownership id. */
export const rememberPrincipal = async (principal: Principal): Promise<void> => {
   const
      doc = await readSet(USER_TOKENS_DOC),
      principals = { ...doc?.principals, [ownershipId(principal)]: { principal, at: new Date().toISOString() } }
   await (doc?._etag
      ? replaceSet({ ...doc, principals }, doc._etag)
      : createSet({ id: randomUUID(), setName: USER_TOKENS_DOC, keys: [], tokens: [], principals }))
}

/** Returns the creator's latest remembered principal, or undefined when none is stored. */
export const latestPrincipal = async (ownerId: string): Promise<Principal | undefined> =>
   (await readSet(USER_TOKENS_DOC))?.principals?.[ownerId]?.principal
