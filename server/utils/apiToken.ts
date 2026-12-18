import type { H3Event } from 'h3'
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'

/** Reserved document holding user-scoped tokens. */
export const USER_TOKENS_DOC = '_tokens'

/** Returns the sha256 hex digest of a token secret. */
export const hashSecret = (secret: string) => createHash('sha256').update(secret).digest('hex')

/** Mints a token string and its storable record; the secret is never stored. */
export const newToken = (kind: 'set' | 'user', name: string, createdBy: string, set?: string, expiresAt?: string) => {
   const
      id = randomBytes(9).toString('base64url'),
      secret = randomBytes(32).toString('base64url'),
      token = kind === 'set' ? `clts_${set}.${id}_${secret}` : `cltu_${id}_${secret}`,
      record: ApiToken = { id, name, hash: hashSecret(secret), createdBy, createdAt: new Date().toISOString(), expiresAt }
   return { token, record }
}

/** Parses `clts_<set>.<id>_<secret>` or `cltu_<id>_<secret>`; undefined when malformed. */
export const parseToken = (str: string): ParsedToken | undefined => {
   const
      set = SET_RE.exec(str),
      user = USER_RE.exec(str)
   return set
      ? { kind: 'set', set: set[1], id: set[2]!, secret: set[3]! }
      : user
         ? { kind: 'user', id: user[1]!, secret: user[2]! }
         : undefined
}

/** Resolves a bearer token: undefined if no bearer header, null if invalid/unknown/expired. */
export const findTokenPrincipal = async (event: H3Event): Promise<TokenAuth | null | undefined> => {
   const bearer = /^Bearer\s+(\S+)$/i.exec(getHeader(event, 'authorization') ?? '')?.[1]
   if (!bearer) return undefined
   const parsed = parseToken(bearer)
   if (!parsed) return null
   const
      docName = parsed.kind === 'set' ? parsed.set! : USER_TOKENS_DOC,
      doc = await readSet(docName).catch(() => undefined),
      token = doc?.tokens?.find(t => t.id === parsed.id)
   if (!doc || !token || !matches(token.hash, hashSecret(parsed.secret))) return null
   if (token.expiresAt && Date.parse(token.expiresAt) <= Date.now()) return null
   const principal = parsed.kind === 'set' ? setPrincipal(parsed.set!, token) : token.principal
   if (!principal) return null
   touch(doc, token.id)
   return {
      principal,
      tokenScope: parsed.kind === 'set' ? { kind: 'set', set: parsed.set! } : { kind: 'user' },
      token
   }
}

const
   SET_RE = /^clts_([a-z0-9-]{1,64})\.([\w-]{12})_([\w-]{43})$/,
   USER_RE = /^cltu_([\w-]{12})_([\w-]{43})$/,
   HOUR = 3_600_000,

   matches = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b)),

   setPrincipal = (set: string, token: ApiToken): Principal => ({
      provider: 'oidc',
      issuer: `clortho:token:${set}`,
      id: `token:${token.id}`,
      name: `token:${token.name}`,
      emailVerified: false,
      groups: []
   }),

   touch = (doc: SetDoc, id: string) => {
      const
         now = Date.now(),
         last = doc.tokens?.find(t => t.id === id)?.lastUsedAt
      if (!doc._etag || (last && now - Date.parse(last) < HOUR)) return
      const tokens = doc.tokens!.map(t => t.id === id ? { ...t, lastUsedAt: new Date(now).toISOString() } : t)
      replaceSet({ ...doc, tokens }, doc._etag).catch(() => {})
   }
