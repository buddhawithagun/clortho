import { calculateJwkThumbprint, exportJWK, exportPKCS8, generateKeyPair } from 'jose'

/** Algorithms allowed for key generation. */
export const APPROVED_ALGS: readonly GenAlg[] = ['RS256', 'ES256', 'EdDSA']

/** Algorithms accepted on import. Imported keys are publish-only (verification of old tokens). */
export const IMPORT_ALGS: readonly KnownAlg[] = [
   'RS256', 'RS384', 'RS512', 'PS256', 'PS384', 'PS512', 'ES256', 'ES384', 'ES512', 'EdDSA', 'Ed25519'
]

const genOptions: Record<GenAlg, { extractable: true, modulusLength?: number, crv?: string }> = {
   RS256: { extractable: true, modulusLength: 3072 },
   ES256: { extractable: true },
   EdDSA: { extractable: true, crv: 'Ed25519' }
}

/** Projects ONLY allowlisted public JWK fields. Never spreads the source JWK. */
export const projectPublicJwk = (jwk: Record<string, unknown>, kid: string, alg?: KeyAlg): PublicJwk => ({
   kty: String(jwk.kty),
   kid,
   use: 'sig',
   ...alg ? { alg } : {},
   ...jwk.n ? { n: String(jwk.n) } : {},
   ...jwk.e ? { e: String(jwk.e) } : {},
   ...jwk.crv ? { crv: String(jwk.crv) } : {},
   ...jwk.x ? { x: String(jwk.x) } : {},
   ...jwk.y ? { y: String(jwk.y) } : {}
})

/** Generates a keypair for an approved alg. Private material is returned, never stored. */
export const generateKey = async (alg: GenAlg) => {
   if (!APPROVED_ALGS.includes(alg)) throw new Error(`algorithm ${alg} not approved`)
   const
      { publicKey, privateKey } = await generateKeyPair(alg, genOptions[alg]),
      publicJwk = await exportJWK(publicKey),
      kid = await calculateJwkThumbprint(publicJwk),
      privateJwk = await exportJWK(privateKey),
      privatePkcs8 = await exportPKCS8(privateKey)
   return {
      publicJwk: projectPublicJwk(publicJwk, kid, alg),
      privateJwk: { ...privateJwk, kid, alg, use: 'sig' },
      privatePkcs8,
      kid
   }
}
