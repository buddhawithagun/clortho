export default defineEventHandler(async event => {
   const valid = validateSetName(getRouterParam(event, 'set') ?? '')
   if (!valid.ok) return problem(event, 400, 'invalid-set-name', 'Invalid set name', valid.reason)

   const
      kid = decodeURIComponent(getRouterParam(event, 'kid') ?? ''),
      body = await readBody<{ retireAt?: string, reason?: unknown }>(event).catch(() => undefined),
      retireAt = body?.retireAt ? new Date(body.retireAt) : undefined,
      reason = parseReason(body?.reason)
   if (!retireAt || Number.isNaN(retireAt.getTime()) || retireAt <= new Date())
      return problem(event, 400, 'invalid-retire-at', 'retireAt must be a valid future UTC timestamp')
   if (reason === undefined)
      return problem(event, 400, 'invalid-reason', `Reason must be text up to ${MAX_DESCRIPTION} characters`)

   return mutateKey(event, valid.name, kid, entry =>
      entry.revokedAt
         ? { error: 'Key is revoked and cannot be retired' }
         : { entry: { ...entry, retireAt: retireAt.toISOString(), ...reason && { retireReason: reason } } })
})
