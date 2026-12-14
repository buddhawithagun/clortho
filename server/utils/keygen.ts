import { calculateJwkThumbprint, exportJWK, exportPKCS8, generateKeyPair } from 'jose'

export const APPROVED_ALGS: readonly KeyAlg[] = ['RS256', 'ES256', 'EdDSA']

const genOptions: Record<KeyAlg, { extractable: true, modulusLength?: number, crv?: string }> = {
   RS256: { extractable: true, modulusLength: 3072 },
   ES256: { extractable: true },
   EdDSA: { extractable: true, crv: 'Ed25519' }
}

/** Projects ONLY allowlisted public JWK fields. Never spreads the source JWK. */
export const projectPublicJwk = (jwk: Record<string, unknown>, kid: string, alg: KeyAlg): PublicJwk => ({
   kty: String(jwk.kty),
   kid,
   use: 'sig',
   alg,
   ...jwk.n ? { n: String(jwk.n) } : {},
   ...jwk.e ? { e: String(jwk.e) } : {},
   ...jwk.crv ? { crv: String(jwk.crv) } : {},
   ...jwk.x ? { x: String(jwk.x) } : {},
   ...jwk.y ? { y: String(jwk.y) } : {}
})

/** Generates a keypair for an approved alg. Private material is returned, never stored. */
export const generateKey = async (alg: KeyAlg) => {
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
