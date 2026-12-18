import { describe, expect, it } from 'vitest'
import { cacheMaxAge, isServedAt, lifecycleAt } from '~~/server/utils/lifecycle'

const
   now = new Date('2026-01-01T00:00:00Z'),
   at = (seconds: number) => new Date(now.getTime() + seconds * 1000).toISOString(),
   key = (extra: Record<string, unknown> = {}) => ({ kid: 'k', ...extra }) as unknown as KeyEntry,
   active = key(),
   retiring = key({ retireAt: at(60) }),
   retired = key({ retireAt: at(-60) }),
   revoked = key({ revokedAt: at(-10), retireAt: at(60) })

describe('lifecycle', () => {
   it('classifies key states', () => {
      expect(lifecycleAt(active, now)).toBe('active')
      expect(lifecycleAt(retiring, now)).toBe('retiring')
      expect(lifecycleAt(retired, now)).toBe('retired')
      expect(lifecycleAt(revoked, now)).toBe('revoked')
   })

   it('serves only active and retiring keys', () => {
      expect(isServedAt(active, now)).toBe(true)
      expect(isServedAt(retiring, now)).toBe(true)
      expect(isServedAt(retired, now)).toBe(false)
      expect(isServedAt(revoked, now)).toBe(false)
   })

   it('caps cache max-age at the nearest deadline', () => {
      expect(cacheMaxAge([active], now)).toBe(300)
      expect(cacheMaxAge([active, retiring], now)).toBe(60)
      expect(cacheMaxAge([key({ retireAt: at(9000) })], now)).toBe(300)
      expect(cacheMaxAge([retired, revoked], now)).toBe(300)
   })
})
