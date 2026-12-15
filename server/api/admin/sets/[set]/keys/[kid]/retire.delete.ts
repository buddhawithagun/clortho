export default defineEventHandler(async event => {
   const valid = validateSetName(getRouterParam(event, 'set') ?? '')
   if (!valid.ok) return problem(event, 400, 'invalid-set-name', 'Invalid set name', valid.reason)

   const kid = decodeURIComponent(getRouterParam(event, 'kid') ?? '')
   return mutateKey(event, valid.name, kid, entry =>
      entry.revokedAt
         ? { error: 'Key is revoked and cannot be modified' }
         : !entry.retireAt
            ? { error: 'Key has no scheduled retirement' }
            : new Date(entry.retireAt) <= new Date()
               ? { error: 'Key is already retired; generate a new key instead of republishing it' }
               : (({ retireAt, retireReason, ...rest }) => ({ entry: rest }))(entry))
})
