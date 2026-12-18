import { describe, expect, it } from 'vitest'
import { hashSecret, newToken, parseToken } from '~~/server/utils/apiToken'
import { setTokenAllows } from '~~/server/utils/tokenScope'

const
   setMint = newToken('set', 'ci', 'alice', 'payments'),
   userMint = newToken('user', 'cli', 'bob'),
   base = '/api/admin/sets/payments'

describe('apiToken', () => {
   it('round-trips a set token through parseToken', () => {
      const parsed = parseToken(setMint.token)
      expect(parsed).toMatchObject({ kind: 'set', set: 'payments', id: setMint.record.id })
      expect(setMint.token.startsWith('clts_payments.')).toBe(true)
   })

   it('parses user tokens with the user prefix and no set', () => {
      const parsed = parseToken(userMint.token)
      expect(parsed).toMatchObject({ kind: 'user', id: userMint.record.id })
      expect(parsed?.set).toBeUndefined()
      expect(userMint.token.startsWith('cltu_')).toBe(true)
   })

   it('stores a hash that matches only the real secret', () => {
      const secret = parseToken(setMint.token)!.secret
      expect(setMint.record.hash).toBe(hashSecret(secret))
      expect(setMint.record.hash).not.toBe(hashSecret(`${secret.slice(0, -1)}x`))
      expect(JSON.stringify(setMint.record)).not.toContain(secret)
   })

   it('rejects malformed token strings', () => {
      const
         secret = 'a'.repeat(43),
         id = 'b'.repeat(12),
         bad = [
            '',
            'garbage',
            `cltx_${id}_${secret}`,
            `cltu_${id}_${secret.slice(1)}`,
            `cltu_${id.slice(1)}_${secret}`,
            `clts_${id}_${secret}`,
            `clts_Payments.${id}_${secret}`,
            `${userMint.token} `
         ]
      bad.forEach(s => expect(parseToken(s)).toBeUndefined())
   })

   it('allows key operations on the token set only', () => {
      expect(setTokenAllows('POST', `${base}/generate`, 'payments')).toBe(true)
      expect(setTokenAllows('GET', base, 'payments')).toBe(true)
      expect(setTokenAllows('POST', `${base}/keys/k1/revoke`, 'payments')).toBe(true)
      expect(setTokenAllows('POST', '/api/admin/sets/other/generate', 'payments')).toBe(false)
   })

   it('denies rename, token and unlisted routes', () => {
      expect(setTokenAllows('PATCH', base, 'payments')).toBe(false)
      expect(setTokenAllows('POST', `${base}/rename`, 'payments')).toBe(false)
      expect(setTokenAllows('POST', `${base}/tokens`, 'payments')).toBe(false)
      expect(setTokenAllows('GET', '/api/admin/tokens', 'payments')).toBe(false)
      expect(setTokenAllows('GET', `${base}x`, 'payments')).toBe(false)
   })
})
