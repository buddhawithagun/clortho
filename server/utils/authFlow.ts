import { createError, getCookie, getQuery, getRequestURL, sendRedirect } from 'nuxt/server'
import type { RequestEvent } from 'nuxt/server'
import { authConfig, authConfigKey } from './authConfig'
import { authIdentity } from './authIdentity'
import { adminPolicy, isAdmin, sysadminPolicy } from './authPolicy'
import { githubEmail, microsoftGroups } from './authProfiles'
import { cacheAuthPhoto } from './authPhoto'

/** Enforces provider selection before initiation/callback and sanitizes provider failures. */
export const runAuth = async (event: RequestEvent, provider: AuthProvider, run: (config: AuthConfig) => unknown) => {
   event.res.headers.set('cache-control', 'no-store')
   const
      config = authConfig(getRequestURL(event, { xForwardedHost: false, xForwardedProto: false }), provider),
      policy = adminPolicy(),
      sys = sysadminPolicy(),
      { code } = getQuery(event)
   if (!policy.emails.length && !policy.domains.length && !policy.groups.length &&
      !sys.emails.length && !sys.groups.length)
      throw createError({ statusCode: 403, statusMessage: msg('auth.noAdmins') })
   try {
      if (code && (typeof code !== 'string' || !getCookie(event, 'nuxt-auth-state') ||
         (['microsoft', 'oidc', 'okta'].includes(provider) && !getCookie(event, 'nuxt-auth-pkce')) ||
         (['oidc', 'okta'].includes(provider) && !getCookie(event, 'nuxt-auth-nonce')))) throw new Error('Invalid callback')
      return await run(config)
   } catch (error) {
      await clearUserSession(event)
      const denied = error instanceof Error && 'statusCode' in error && error.statusCode === 403
      throw createError({ statusCode: denied ? 403 : 401, statusMessage: msg(denied ? 'auth.accessDenied' : 'auth.signInFailed') })
   }
}

/** Authorizes authenticated profiles before replacing the session; never stores provider tokens. */
export const finishAuth = async (
   event: RequestEvent, config: AuthConfig, profile: Record<string, unknown>, token: unknown
) => {
   if (typeof token !== 'string' || !token) throw new Error('Missing access token')
   const principal = authIdentity(config, profile)
   if (config.provider === 'microsoft') principal.groups = await microsoftGroups(token)
   if (config.provider === 'github') {
      principal.email = await githubEmail(token)
      principal.emailVerified = Boolean(principal.email)
   }
   if (!isAdmin(principal)) throw createError({ statusCode: 403, statusMessage: msg('auth.accessDenied') })
   const session = {
      user: principal, authVersion: 2, authConfig: authConfigKey(config), expiresAt: Date.now() + 8 * 60 * 60 * 1000
   }
   if (Buffer.byteLength(JSON.stringify(session)) > 2400) throw new Error('Identity too large for cookie')
   await replaceUserSession(event, session, {
      maxAge: 8 * 60 * 60,
      cookie: { httpOnly: true, sameSite: 'lax', secure: config.redirectURL.startsWith('https://'), path: '/' }
   })
   await rememberPrincipal(principal).catch(() => {})
   await cacheAuthPhoto(principal, profile.picture ?? profile.avatar_url, token)
   return sendRedirect(event, '/admin')
}