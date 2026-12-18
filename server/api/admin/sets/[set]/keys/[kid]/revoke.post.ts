export default defineEventHandler(async event => {
   const valid = validateSetName(getRouterParam(event, 'set') ?? '')
   if (!valid.ok) return problem(event, 400, 'invalid-set-name', msg('name.invalid'), valid.reason)

   const
      kid = decodeURIComponent(getRouterParam(event, 'kid') ?? ''),
      body = await readBody<{ reason?: unknown }>(event).catch(() => undefined),
      reason = parseReason(body?.reason)
   if (reason === undefined)
      return problem(event, 400, 'invalid-reason', msg('keys.invalidReason', { max: MAX_DESCRIPTION }))

   return mutateKey(event, valid.name, kid, 'key.revoke', entry =>
      entry.revokedAt
         ? { error: msg('keys.alreadyRevoked') }
         : {
            entry: { ...entry, revokedAt: new Date().toISOString(), ...reason && { revokeReason: reason } },
            ...reason && { detail: reason }
         })
})
