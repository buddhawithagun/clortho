declare module '#auth-utils' {
   interface User extends Principal {}

   interface UserSession {
      authVersion?: number
      authConfig?: string
      expiresAt?: number
   }
}

declare global {
   type AuthProvider = 'microsoft' | 'oidc' | 'okta' | 'google' | 'github'

   type AuthConfig = {
      provider: AuthProvider
      issuer: string
      clientId: string
      clientSecret: string
      redirectURL: string
      scope: string[]
      tenant?: string
   }

   type AuthSession = {
      user?: unknown
      authVersion?: number
      authConfig?: string
      expiresAt?: number
   }

   type AuthDiscovery = {
      issuer: string
      authorization_endpoint: string
      token_endpoint: string
      userinfo_endpoint: string
   }
}

export {}
