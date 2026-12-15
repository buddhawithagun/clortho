import { authConfigKey } from './authConfig'

/** Reads trimmed allowlists; groups retain the issuer's case-sensitive identifiers. */
export const adminPolicy = () => ({
   emails: list(process.env.ADMIN_EMAILS).map(value => value.toLowerCase()),
   domains: list(process.env.ADMIN_DOMAINS).map(value => value.toLowerCase()),
   groups: list(process.env.ADMIN_GROUPS)
})

/** Reads the sysadmin allowlists; deliberately no domain rule for blanket bypass rights. */
export const sysadminPolicy = () => ({
   emails: list(process.env.SYSADMIN_EMAILS).map(value => value.toLowerCase()),
   domains: [] as string[],
   groups: list(process.env.SYSADMIN_GROUPS)
})

/** Applies exact OR rules; sysadmins are admitted implicitly without ADMIN_* entries. */
export const isAdmin = (principal: Principal) => matches(principal, adminPolicy()) || isSysadmin(principal)

/** True when the principal may bypass per-set ownership restrictions. */
export const isSysadmin = (principal: Principal) => matches(principal, sysadminPolicy())

/** Rejects legacy, expired, malformed, and differently configured sessions. */
export const sessionPrincipal = (session: AuthSession, config: AuthConfig): Principal | undefined => {
   if (session.authVersion !== 2 || session.authConfig !== authConfigKey(config) ||
      !Number.isFinite(session.expiresAt) || session.expiresAt! <= Date.now()) return
   const user = session.user
   if (!user || typeof user !== 'object') return
   const principal = user as Principal
   if (principal.provider !== config.provider || principal.issuer !== config.issuer ||
      !text(principal.id) || !text(principal.name) || typeof principal.emailVerified !== 'boolean' ||
      (principal.email !== undefined && !text(principal.email)) ||
      !Array.isArray(principal.groups) || !principal.groups.every(text)) return
   return principal
}

/** Keeps historical Microsoft ownership while isolating every other identity. */
export const ownershipId = (principal: Principal) => principal.provider === 'microsoft'
   ? principal.id
   : `auth:${identityKey(principal)}`

/** Encodes identity tuples unambiguously, including Microsoft tenant identity. */
export const identityKey = (principal: Principal) => JSON.stringify([principal.provider, principal.issuer, principal.id])

const
   list = (value?: string) => (value ?? '').split(',').map(item => item.trim()).filter(Boolean),
   text = (value: unknown): value is string => typeof value === 'string' && value.length > 0 && value.length <= 2048,

   matches = (principal: Principal, policy: { emails: string[], domains: string[], groups: string[] }) => {
      const
         email = principal.email?.toLowerCase(),
         validEmail = principal.emailVerified && email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      return Boolean(validEmail && (policy.emails.includes(email) || policy.domains.includes(email.split('@')[1]!)) ||
         principal.groups.some(group => policy.groups.includes(group)))
   }