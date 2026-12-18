declare global {
   type GenAlg = 'RS256' | 'ES256' | 'EdDSA'

   type KnownAlg = GenAlg | 'RS384' | 'RS512' | 'PS256' | 'PS384' | 'PS512' | 'ES384' | 'ES512' | 'Ed25519'

   type KeyAlg = KnownAlg | (string & {})

   type PublicJwk = {
      kty: string
      kid: string
      use: 'sig'
      alg?: KeyAlg
      n?: string
      e?: string
      crv?: string
      x?: string
      y?: string
   }

   type KeyLifecycle = 'active' | 'retiring' | 'retired' | 'revoked'

   type KeyEntry = {
      jwk: PublicJwk
      createdAt: string
      createdBy: string
      owner: string
      ownerName?: string
      retireAt?: string
      retireReason?: string
      revokedAt?: string
      revokeReason?: string
      imported?: { source?: string, at: string }
   }

   type SetMember = {
      id: string
      name: string
      email?: string
   }

   type SetMemberRef = {
      id?: string
      email?: string
      name?: string
   }

   type SetDoc = {
      id: string
      setName: string
      description?: string
      keys: KeyEntry[]
      owner?: SetMember
      admins?: SetMemberRef[]
      deletedAt?: string
      deletedBy?: string
      audit?: AuditEntry[]
      _etag?: string
   }

   type AuditEntry = {
      at: string
      action: string
      actor: string
      kid?: string
      detail?: string
   }

   type Principal = {
      provider: AuthProvider
      id: string
      issuer: string
      name: string
      email?: string
      emailVerified: boolean
      groups: string[]
   }

   type ProblemDetail = {
      type: string
      title: string
      status: number
      detail?: string
   }
}

export {}
