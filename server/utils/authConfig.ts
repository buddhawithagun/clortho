import { createHash } from 'node:crypto'
import { createError } from 'h3'

/** Resolves the selected provider without falling back on invalid configuration. */
export const authProvider = (): AuthProvider => {
   const value = process.env.AUTH_PROVIDER ?? 'microsoft'
   if (!['microsoft', 'oidc', 'okta', 'google', 'github'].includes(value)) throw authConfigError()
   return value as AuthProvider
}

/** Validates the request origin used for callbacks and mutation checks. */
export const authOrigin = (url: URL) => {
   if (url.username || url.password || (url.protocol !== 'https:' && !(url.protocol === 'http:' &&
      ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)))) throw authConfigError()
   return url.origin
}

/** Loads provider settings and derives the callback from the request URL. */
export const authConfig = (url: URL, expected = authProvider()): AuthConfig => {
   const provider = authProvider()
   if (provider !== expected) throw createError({ statusCode: 404, statusMessage: 'Provider disabled' })
   const
      prefix = provider.toUpperCase(),
      clientId = required(`${prefix}_CLIENT_ID`),
      clientSecret = required(`${prefix}_CLIENT_SECRET`),
      tenant = provider === 'microsoft' ? required('MICROSOFT_TENANT_ID') : undefined,
      issuer = provider === 'microsoft'
         ? `https://login.microsoftonline.com/${tenant}/v2.0`
         : provider === 'google'
            ? 'https://accounts.google.com'
            : provider === 'github' ? 'https://github.com' : required(`${prefix}_ISSUER`),
      scope = provider === 'microsoft'
         ? ['User.Read']
         : provider === 'github'
            ? ['read:user', 'user:email']
            : [...new Set(['openid', 'profile', 'email', ...(process.env[`${prefix}_SCOPES`] ?? '').split(/\s+/).filter(Boolean)])]
   if (tenant && !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(tenant)) throw authConfigError()
   if (tenant && tenant !== tenant.toLowerCase()) throw authConfigError()
   trustedIssuer(issuer)
   return { provider, issuer, clientId, clientSecret, tenant, scope, redirectURL: `${authOrigin(url)}/auth/${provider}` }
}

/** Binds a session to the provider, issuer, and application registration. */
export const authConfigKey = (config: AuthConfig) => createHash('sha256')
   .update(JSON.stringify([config.provider, config.issuer, config.clientId])).digest('hex')

/** Reports configuration failures without disclosing credentials. */
export const authConfigError = () => createError({ statusCode: 503, statusMessage: 'Authentication configuration invalid' })

const
   required = (key: string) => {
      const value = process.env[key]?.trim()
      if (!value) throw authConfigError()
      return value
   },

   trustedIssuer = (value: string) => {
      try {
         const url = new URL(value)
         if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash ||
            value.endsWith('/') || url.href.replace(/\/$/, '') !== value) throw authConfigError()
      } catch { throw authConfigError() }
   }