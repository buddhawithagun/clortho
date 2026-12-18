import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { interpolate, lookup } from '~~/shared/utils/interpolate'

let mod: typeof import('~~/server/utils/messages')

const
   file = join(mkdtempSync(join(tmpdir(), 'clortho-')), 'messages.json'),
   warned: unknown[][] = [],
   warn = (...args: unknown[]) => warned.push(args)

beforeAll(async () => {
   writeFileSync(file, JSON.stringify({ name: { reserved: 'Nope: {name}', bogus: 'x' } }))
   vi.stubEnv('MESSAGES_FILE', file)
   vi.stubGlobal('interpolate', interpolate)
   vi.stubGlobal('lookup', lookup)
   vi.stubGlobal('log', { warn })
   mod = await import('~~/server/utils/messages')
})

describe('interpolate', () => {
   it('substitutes known tokens and keeps unknown ones', () =>
      expect(interpolate('{a} and {b}', { a: 1 })).toBe('1 and {b}'))

   it('returns the template untouched without vars', () => expect(interpolate('{a}')).toBe('{a}'))
})

describe('messages overrides', () => {
   it('applies an override with interpolation', () =>
      expect(mod.msg('name.reserved' as MessageKey, { name: 'api' })).toBe('Nope: api'))

   it('keeps sibling defaults', () => expect(mod.msg('name.notLowercase' as MessageKey)).toBe('Name must be lowercase'))

   it('falls back to the key when missing', () => expect(mod.msg('no.such' as MessageKey)).toBe('no.such'))

   it('warns about unknown override keys', () =>
      expect(warned).toContainEqual(['messages: ignoring unknown keys', { file, keys: ['name.bogus'] }]))
})
