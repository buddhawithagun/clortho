declare global {
   type ApiToken = {
      id: string
      name: string
      hash: string
      createdBy: string
      createdAt: string
      expiresAt?: string
      lastUsedAt?: string
      principal?: Principal
      ownerId?: string
   }

   type ApiTokenView = Pick<ApiToken, 'id' | 'name' | 'createdBy' | 'createdAt' | 'expiresAt' | 'lastUsedAt'>

   type TokenScope = { kind: 'set', set: string } | { kind: 'user' }

   type ParsedToken = { kind: 'set' | 'user', set?: string, id: string, secret: string }

   type TokenAuth = { principal: Principal, tokenScope: TokenScope, token: ApiToken }
}

export {}
