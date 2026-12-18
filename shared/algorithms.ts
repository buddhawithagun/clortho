/** Algorithms allowed for key generation. */
export const GEN_ALGS = ['RS256', 'ES256', 'EdDSA'] as const

/** Algorithms recognized on import. Imported keys are publish-only (verification of old tokens). */
export const KNOWN_ALGS: readonly string[] = [
   'RS256', 'RS384', 'RS512', 'PS256', 'PS384', 'PS512', 'ES256', 'ES384', 'ES512', 'EdDSA', 'Ed25519'
]
