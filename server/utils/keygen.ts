import { calculateJwkThumbprint, exportJWK, exportPKCS8, generateKeyPair } from 'jose'
import { GEN_ALGS } from '#shared/algorithms'

const genOptions: Record<Alg, { extractable: true, modulusLength?: number, crv?: string }> = {
   RS256: { extractable: true, modulusLength: 3072 },
   ES256: { extractable: true },
   EdDSA: { extractable: true, crv: 'Ed25519' }
}

/** Projects ONLY allowlisted public JWK fields. Never spreads the source JWK. */
export const projectPublicJwk = (jwk: Record<string, unknown>, kid: string, alg?: string): PublicJwk => ({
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
export const generateKey = async (alg: Alg) => {
   if (!GEN_ALGS.includes(alg)) throw new Error(`algorithm ${alg} not approved`)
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
