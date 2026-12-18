import { createHash } from 'node:crypto'

export default defineEventHandler(async event => {
   const
      raw = getRouterParam(event, 'set') ?? '',
      valid = validateSetName(raw)
   setHeader(event, 'access-control-allow-origin', '*')
   if (!valid.ok) return problem(event, 404, 'unknown-set', msg('sets.unknown'))

   let doc: SetDoc | undefined
   try {
      doc = await readSet(valid.name)
   } catch (e) {
      setHeader(event, 'cache-control', 'no-store')
      return e instanceof RepoError && e.code === 'duplicate'
         ? problem(event, 409, 'name-collision', msg('sets.disabled'))
         : problem(event, 503, 'storage-unavailable', msg('errors.storageUnavailable'))
   }

   const
      now = new Date(),
      served = (doc?.keys ?? []).filter(k => isServedAt(k, now)),
      body = { keys: served.map(k => k.jwk) },
      json = JSON.stringify(body),
      etag = `"${createHash('sha256').update(json).digest('base64url')}"`,
      maxAge = cacheMaxAge(doc?.keys ?? [], now)

   setHeader(event, 'cache-control', `public, max-age=${maxAge}`)
   setHeader(event, 'etag', etag)
   if (getHeader(event, 'if-none-match') === etag) {
      setResponseStatus(event, 304)
      return null
   }
   setHeader(event, 'content-type', 'application/json')
   return json
})
