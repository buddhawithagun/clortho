import { beforeAll, describe, expect, it, vi } from 'vitest'
import { generateKeyPairSync } from 'node:crypto'
import { exportJWK, generateKeyPair } from 'jose'
import { projectPublicJwk } from '~~/server/utils/keygen'

let checkImportKey: typeof import('~~/server/utils/checkImportKey').checkImportKey

const pair = async (alg: string) => {
   const { publicKey, privateKey } = await generateKeyPair(alg, { extractable: true })
   return { pub: await exportJWK(publicKey), priv: await exportJWK(privateKey) }
}

beforeAll(async () => {
   vi.stubGlobal('msg', (key: string) => key)
   vi.stubGlobal('projectPublicJwk', projectPublicJwk)
   checkImportKey = (await import('~~/server/utils/checkImportKey')).checkImportKey
})

describe('checkImportKey', () => {
   it('rejects private key material', async () => {
      const { priv } = await pair('ES256')
      expect(await checkImportKey(priv)).toMatchObject({ ok: false, reason: 'import.privateKey' })
   })

   it('rejects unknown kty', async () =>
      expect(await checkImportKey({ kty: 'oct', kid: 'x' })).toMatchObject({ ok: false, reason: 'import.unknownKty' }))

   it('infers alg from curve and strips extra fields', async () => {
      const
         { pub } = await pair('ES256'),
         res = await checkImportKey({ ...pub, extra: 'nope' })
      expect(res).toMatchObject({ ok: true, warn: [], jwk: { alg: 'ES256', crv: 'P-256', use: 'sig' } })
      expect(res.ok && 'extra' in res.jwk).toBe(false)
      expect(res.ok && res.jwk.kid.length).toBeGreaterThan(0)
   })

   it('warns on unrecognized alg', async () => {
      const { pub } = await pair('EdDSA')
      expect(await checkImportKey({ ...pub, alg: 'XYZ' })).toMatchObject({ ok: true, warn: ['import.unknownAlg'] })
   })

   it('warns on weak RSA', async () => {
      const pub = generateKeyPairSync('rsa', { modulusLength: 1024 }).publicKey.export({ format: 'jwk' })
      expect(await checkImportKey(pub)).toMatchObject({ ok: true, warn: ['import.weakRsa'], jwk: { alg: 'RS256' } })
   })
})
