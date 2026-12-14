import { describe, expect, it } from 'vitest'
import { validateSetName } from '../../server/utils/setName'

describe('validateSetName', () => {
   it.each(['payments', 'a', 'svc-signing-2026', 'x'.repeat(64)])('accepts %s', name => {
      expect(validateSetName(name).ok).toBe(true)
   })

   it.each(['admin', 'api', 'healthz', 'index'])('rejects reserved name %s', name => {
      expect(validateSetName(name).ok).toBe(false)
   })

   it.each(['_nuxt', '.auth', 'nuxt-x', '-lead', 'trail-', 'UPPER', 'has space', '', 'x'.repeat(65)])(
      'rejects %s', name => {
         expect(validateSetName(name).ok).toBe(false)
      })
})
