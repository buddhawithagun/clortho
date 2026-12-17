declare global {
   type SetSummary = { setName: string, description: string, keyCount: number, collision: boolean }

   type SetListResponse = { sets: SetSummary[], continuationToken: string | null }

   type KeyView = KeyEntry & { lifecycle: KeyLifecycle, served: boolean }

   type SetDetailResponse = {
      setName: string
      description: string
      keys: KeyView[]
      owner: SetMember | null
      admins: SetMemberRef[]
      canManage: boolean
   }

   type MembersResponse = { owner: SetMember | null, admins: SetMemberRef[], canManage: boolean }

   type GenerateResponse = {
      kid: string
      publicJwk: PublicJwk
      privateJwk: Record<string, unknown>
      privatePkcs8: string
   }

   type ImportResult = {
      imported: string[]
      skipped: { kid: string, reason: string }[]
      warnings: { kid: string, reason: string }[]
   }

   type MeResponse = {
      id: string
      issuer: string
      provider: AuthProvider
      name: string
      email: string | null
      sysadmin: boolean
   }
}

export {}
