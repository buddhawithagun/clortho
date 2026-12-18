import { beforeAll, describe, expect, it, vi } from 'vitest'

let validateSetName: typeof import('~~/server/utils/setName').validateSetName

beforeAll(async () => {
   vi.stubGlobal('msg', (key: string) => key)
   validateSetName = (await import('~~/server/utils/setName')).validateSetName
})

describe('validateSetName', () => {
   it('accepts a valid name', () => expect(validateSetName('my-app-2')).toEqual({ ok: true, name: 'my-app-2' }))

   it('rejects uppercase', () => expect(validateSetName('MyApp')).toEqual({ ok: false, reason: 'name.notLowercase' }))

   it('rejects reserved names', () => expect(validateSetName('admin')).toEqual({ ok: false, reason: 'name.reserved' }))

   it('rejects reserved prefixes', () =>
      expect(validateSetName('nuxt-thing')).toEqual({ ok: false, reason: 'name.reservedPrefix' }))

   it('rejects names over 64 chars', () =>
      expect(validateSetName('a'.repeat(65))).toEqual({ ok: false, reason: 'name.pattern' }))

   it('rejects bad characters and edge hyphens', () => {
      expect(validateSetName('a/b').ok).toBe(false)
      expect(validateSetName('-ab').ok).toBe(false)
      expect(validateSetName('ab-').ok).toBe(false)
      expect(validateSetName('a.b').ok).toBe(false)
   })
})
