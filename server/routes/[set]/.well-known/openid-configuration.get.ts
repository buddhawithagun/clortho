import { GEN_ALGS } from '#shared/algorithms'

export default defineEventHandler(event => {
   const valid = validateSetName(getRouterParam(event, 'set') ?? '')
   setHeader(event, 'access-control-allow-origin', '*')
   if (!valid.ok) return problem(event, 404, 'unknown-set', msg('sets.unknown'))

   const issuer = `${getRequestURL(event).origin}/${valid.name}`
   setHeader(event, 'cache-control', 'public, max-age=3600')
   return {
      issuer,
      jwks_uri: `${issuer}/.well-known/jwks.json`,
      id_token_signing_alg_values_supported: GEN_ALGS
   }
})
