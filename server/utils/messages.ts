import { readFileSync } from 'node:fs'
import { messages as defaults } from '#shared/messages'

/** Default messages deep-merged with MESSAGES_FILE overrides, cached after the first call. */
export const messages = (): Messages => cache ??= load()

/** Resolves a message key and interpolates `{name}` tokens; falls back to the key itself. */
export const msg = (key: MessageKey, vars?: MessageVars) => interpolate(lookup(messages(), key) ?? key, vars)

let cache: Messages | undefined

const
   isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v),

   merge = (base: Record<string, unknown>, over: Record<string, unknown>, unknown: string[], prefix = ''): Record<string, unknown> => (
      Object.keys(over).filter(k => !Object.hasOwn(base, k)).forEach(k => unknown.push(prefix + k)),
      Object.fromEntries(Object.entries(base).map(([k, v]) => [
         k,
         isObj(v)
            ? merge(v, isObj(over[k]) ? over[k] : {}, unknown, `${prefix}${k}.`)
            : typeof over[k] === 'string' ? over[k] : v
      ]))
   ),

   load = (): Messages => {
      const file = process.env.MESSAGES_FILE
      if (!file) return defaults
      try {
         const raw: unknown = JSON.parse(readFileSync(file, 'utf8'))
         if (!isObj(raw)) throw new Error('root must be a JSON object')
         const
            unknown: string[] = [],
            merged = merge(defaults, raw, unknown) as Messages
         unknown.length && console.warn(`[messages] ignoring unknown keys in ${file}: ${unknown.join(', ')}`)
         return merged
      } catch (e) {
         console.warn(`[messages] using defaults, could not load ${file}: ${(e as Error).message}`)
         return defaults
      }
   }
