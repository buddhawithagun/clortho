export default defineEventHandler(async event => {
   const valid = validateSetName(getRouterParam(event, 'set') ?? '')
   if (!valid.ok) return problem(event, 400, 'invalid-set-name', msg('name.invalid'), valid.reason)

   const kid = decodeURIComponent(getRouterParam(event, 'kid') ?? '')
   return mutateKey(event, valid.name, kid, 'key.retire.cancel', entry =>
      entry.revokedAt
         ? { error: msg('keys.revokedImmutable') }
         : !entry.retireAt
            ? { error: msg('keys.noRetirement') }
            : new Date(entry.retireAt) <= new Date()
               ? { error: msg('keys.alreadyRetired') }
               : (({ retireAt, retireReason, ...rest }) => ({ entry: rest }))(entry))
})
