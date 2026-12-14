import { describe, expect, it } from 'vitest'
import { cacheMaxAge, isServedAt, lifecycleAt } from '../../server/utils/lifecycle'

const
   now = new Date('2026-12-08T12:00:00Z'),
   entry = (overrides: Partial<KeyEntry> = {}): KeyEntry => ({
      jwk: { kty: 'EC', kid: 'k', use: 'sig', alg: 'ES256' },
      createdAt: '2026-12-01T00:00:00Z',
      createdBy: 'oid',
      owner: 'team@example.com',
      ...overrides
   })

describe('lifecycle', () => {
   it('active key is served', () => {
      expect(lifecycleAt(entry(), now)).toBe('active')
      expect(isServedAt(entry(), now)).toBe(true)
   })

   it('retiring key is served until the deadline, retired after', () => {
      const retiring = entry({ retireAt: '2026-12-08T13:00:00Z' })
      expect(lifecycleAt(retiring, now)).toBe('retiring')
      expect(isServedAt(retiring, now)).toBe(true)
      const after = new Date('2026-12-08T13:00:01Z')
      expect(lifecycleAt(retiring, after)).toBe('retired')
      expect(isServedAt(retiring, after)).toBe(false)
   })

   it('revoked key is never served, even with a future retireAt', () => {
      const revoked = entry({ revokedAt: '2026-12-08T11:00:00Z', retireAt: '2027-01-01T00:00:00Z' })
      expect(lifecycleAt(revoked, now)).toBe('revoked')
      expect(isServedAt(revoked, now)).toBe(false)
   })

   it('cacheMaxAge defaults to 300 and caps at the nearest deadline', () => {
      expect(cacheMaxAge([entry()], now)).toBe(300)
      expect(cacheMaxAge([entry({ retireAt: '2026-12-08T12:01:00Z' })], now)).toBe(60)
      expect(cacheMaxAge([entry({ retireAt: '2026-12-08T12:01:00Z', revokedAt: '2026-12-08T11:00:00Z' })], now)).toBe(300)
   })
})
