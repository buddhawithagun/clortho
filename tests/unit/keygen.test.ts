import { describe, expect, it } from 'vitest'
import { APPROVED_ALGS, generateKey, projectPublicJwk } from '../../server/utils/keygen'

describe('generateKey', () => {
   it.each(APPROVED_ALGS)('%s public JWK contains ONLY allowlisted fields', async alg => {
      const { publicJwk } = await generateKey(alg)
      const allowed = new Set(['kty', 'kid', 'use', 'alg', 'n', 'e', 'crv', 'x', 'y'])
      Object.keys(publicJwk).forEach(k => expect(allowed).toContain(k))
      expect(publicJwk).not.toHaveProperty('d')
      expect(publicJwk).not.toHaveProperty('p')
      expect(publicJwk).not.toHaveProperty('q')
      expect(publicJwk.alg).toBe(alg)
      expect(publicJwk.use).toBe('sig')
      expect(publicJwk.kid.length).toBeGreaterThan(10)
   })

   it('returns private material separately', async () => {
      const { privateJwk, privatePkcs8 } = await generateKey('ES256')
      expect(privateJwk.d).toBeTruthy()
      expect(privatePkcs8).toContain('BEGIN PRIVATE KEY')
   })

   it('rejects unapproved algorithms', async () => {
      await expect(generateKey('HS256' as KeyAlg)).rejects.toThrow('not approved')
   })

   it('projection never copies private fields even if present', () => {
      const projected = projectPublicJwk({ kty: 'EC', crv: 'P-256', x: 'xx', y: 'yy', d: 'SECRET' }, 'kid1', 'ES256')
      expect(JSON.stringify(projected)).not.toContain('SECRET')
   })
})
