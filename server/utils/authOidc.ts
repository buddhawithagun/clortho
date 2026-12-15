import { authConfigError } from './authConfig'

/** Pins discovery issuer and all endpoints to the explicitly trusted HTTPS issuer origin. */
export const discoverAuth = async (issuer: string): Promise<AuthDiscovery> => {
   const
      response = await fetch(`${issuer}/.well-known/openid-configuration`, {
         redirect: 'error', signal: AbortSignal.timeout(5000)
      }),
      discovery = response.ok ? await response.json() as AuthDiscovery : undefined
   if (!discovery || discovery.issuer !== issuer) throw authConfigError()
   for (const name of ['authorization_endpoint', 'token_endpoint', 'userinfo_endpoint'] as const) {
      try {
         const url = new URL(discovery[name])
         if (url.origin !== new URL(issuer).origin || url.username || url.password || url.hash)
            throw authConfigError()
      } catch { throw authConfigError() }
   }
   return discovery
}