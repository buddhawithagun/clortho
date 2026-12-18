import { createError } from 'h3'

/** Maps only an authenticated profile response, never decoded token claims. */
export const authIdentity = (config: AuthConfig, profile: Record<string, unknown>): Principal => {
   const
      microsoft = config.provider === 'microsoft',
      github = config.provider === 'github',
      id = github
         ? Number.isSafeInteger(profile.id) && Number(profile.id) > 0
            ? String(profile.id)
            : undefined
         : text(microsoft ? profile.id : profile.sub),
      email = text(profile.email),
      groups = config.provider === 'oidc' || config.provider === 'okta' ? profile.groups : []
   if (!id || (!microsoft && !github && id !== profile.sub) ||
      (microsoft && !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/.test(id)))
      throw createError({ statusCode: 401, statusMessage: msg('auth.invalidIdentity') })
   if (!Array.isArray(groups) && groups !== undefined ||
      Array.isArray(groups) && (groups.length > 100 || !groups.every(group => Boolean(text(group)))))
      throw createError({ statusCode: 401, statusMessage: msg('auth.invalidGroups') })
   // Graph mail/UPN are directory attributes, not verified-email claims; trusting them is a
   // single-tenant policy decision the deployment must opt into via TRUST_TENANT_EMAILS.
   const microsoftEmail = text(profile.mail) ?? text(profile.userPrincipalName)
   return {
      provider: config.provider,
      id,
      issuer: config.issuer,
      name: text(microsoft ? profile.displayName : profile.name) ?? text(profile.login) ?? id,
      email: microsoft ? microsoftEmail : email,
      emailVerified: microsoft
         ? ['1', 'true'].includes(process.env.TRUST_TENANT_EMAILS ?? '') && Boolean(microsoftEmail)
         : profile.email_verified === true && Boolean(email),
      groups: Array.isArray(groups) ? groups as string[] : []
   }
}

const text = (value: unknown) => typeof value === 'string' && value.trim() && value.length <= 512 ? value.trim() : undefined