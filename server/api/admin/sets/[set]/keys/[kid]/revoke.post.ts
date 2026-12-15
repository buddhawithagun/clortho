export default defineEventHandler(async event => {
   const valid = validateSetName(getRouterParam(event, 'set') ?? '')
   if (!valid.ok) return problem(event, 400, 'invalid-set-name', 'Invalid set name', valid.reason)

   const
      kid = decodeURIComponent(getRouterParam(event, 'kid') ?? ''),
      body = await readBody<{ reason?: unknown }>(event).catch(() => undefined),
      reason = parseReason(body?.reason)
   if (reason === undefined)
      return problem(event, 400, 'invalid-reason', `Reason must be text up to ${MAX_DESCRIPTION} characters`)

   return mutateKey(event, valid.name, kid, entry =>
      entry.revokedAt
         ? { error: 'Key is already revoked' }
         : { entry: { ...entry, revokedAt: new Date().toISOString(), ...reason && { revokeReason: reason } } })
})
