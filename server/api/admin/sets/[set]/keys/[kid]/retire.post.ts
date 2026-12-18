export default defineEventHandler(async event => {
   const valid = validateSetName(getRouterParam(event, 'set') ?? '')
   if (!valid.ok) return problem(event, 400, 'invalid-set-name', msg('name.invalid'), valid.reason)

   const
      kid = decodeURIComponent(getRouterParam(event, 'kid') ?? ''),
      body = await readBody<{ retireAt?: string, reason?: unknown }>(event).catch(() => undefined),
      retireAt = body?.retireAt ? new Date(body.retireAt) : undefined,
      reason = parseReason(body?.reason)
   if (!retireAt || Number.isNaN(retireAt.getTime()) || retireAt <= new Date())
      return problem(event, 400, 'invalid-retire-at', msg('keys.invalidRetireAt'))
   if (reason === undefined)
      return problem(event, 400, 'invalid-reason', msg('keys.invalidReason', { max: MAX_DESCRIPTION }))

   return mutateKey(event, valid.name, kid, 'key.retire', entry =>
      entry.revokedAt
         ? { error: msg('keys.revokedNoRetire') }
         : {
            entry: { ...entry, retireAt: retireAt.toISOString(), ...reason && { retireReason: reason } },
            detail: retireAt.toISOString()
         })
})
