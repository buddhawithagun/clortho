import { calculateJwkThumbprint, importJWK } from 'jose'
import { createPublicKey } from 'node:crypto'
import { KNOWN_ALGS } from '#shared/algorithms'

/** Validates one imported public JWK. Skips only bad material; alg problems become warnings. */
export const checkImportKey = async (raw: unknown)
   : Promise<{ ok: true, jwk: PublicJwk, warn: string[] } | { ok: false, kid: string, reason: string }> => {
   const
      key = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>,
      given = typeof key.kid === 'string' ? key.kid : '',
      shape = key.kty === 'RSA' ? 'RSA' : `${String(key.kty)}:${String(key.crv)}`,
      alg = typeof key.alg === 'string' && key.alg ? key.alg : INFER[shape],
      known = !!alg && KNOWN_ALGS.includes(alg),
      matches = known && (SHAPE[alg!] ?? 'RSA') === shape
   if (PRIVATE_FIELDS.some(f => f in key)) return { ok: false, kid: given, reason: msg('import.privateKey') }
   if (!['RSA', 'EC', 'OKP'].includes(String(key.kty)))
      return { ok: false, kid: given, reason: msg('import.unknownKty', { kty: String(key.kty) }) }
   let bits: number | undefined
   try {
      bits = createPublicKey({ key: key as JsonWebKey, format: 'jwk' })
         .asymmetricKeyDetails?.modulusLength
      matches && await importJWK({ ...key, alg }, alg)
   } catch {
      return { ok: false, kid: given, reason: msg('import.invalidKey') }
   }
   const
      kid = given || await calculateJwkThumbprint(key as Parameters<typeof calculateJwkThumbprint>[0]),
      warn = [
         !alg && msg('import.noAlg'),
         alg && !known && msg('import.unknownAlg', { alg }),
         known && !matches && msg('import.algMismatch'),
         key.kty === 'RSA' && bits && bits < 2048 && msg('import.weakRsa')
      ].filter(w => typeof w === 'string')
   return { ok: true, jwk: projectPublicJwk(key, kid, alg), warn }
}

const
   PRIVATE_FIELDS = ['d', 'p', 'q', 'dp', 'dq', 'qi', 'k'],

   INFER: Record<string, string> = {
      RSA: 'RS256', 'EC:P-256': 'ES256', 'EC:P-384': 'ES384', 'EC:P-521': 'ES512', 'OKP:Ed25519': 'EdDSA'
   },

   SHAPE: Record<string, string> = {
      ES256: 'EC:P-256', ES384: 'EC:P-384', ES512: 'EC:P-521', EdDSA: 'OKP:Ed25519', Ed25519: 'OKP:Ed25519'
   }
