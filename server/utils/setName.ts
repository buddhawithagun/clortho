export const RESERVED_SET_NAMES = new Set(['admin', 'api', 'healthz', 'index'])

const
   pattern = /^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/,
   reservedPrefixes = ['_', '.', 'nuxt']

/** Validates a lowercase set name against format, reserved names, and framework prefixes. */
export const validateSetName = (raw: string): { ok: true, name: string } | { ok: false, reason: string } => {
   const name = raw.toLowerCase()
   if (name !== raw) return { ok: false, reason: msg('name.notLowercase') }
   if (!pattern.test(name)) return { ok: false, reason: msg('name.pattern') }
   if (RESERVED_SET_NAMES.has(name)) return { ok: false, reason: msg('name.reserved', { name }) }
   if (reservedPrefixes.some(p => name.startsWith(p))) return { ok: false, reason: msg('name.reservedPrefix') }
   return { ok: true, name }
}
