import type { H3Event } from 'h3'

/** Reads and validates a `{ name, expiresAt? }` token body; returns the clean input or a problem body to return. */
export const readTokenInput = async (event: H3Event): Promise<{ name: string, expiresAt?: string } | ProblemDetail> => {
   const
      body = await readBody<{ name?: unknown, expiresAt?: unknown }>(event).catch(() => undefined),
      name = typeof body?.name === 'string' ? body.name.trim() : '',
      raw = body?.expiresAt,
      time = typeof raw === 'string' && ISO_RE.test(raw) ? Date.parse(raw) : NaN
   if (!name || name.length > MAX_NAME)
      return problem(event, 400, 'invalid-token-name', msg('tokens.nameInvalid', { max: MAX_NAME }))
   if (raw === undefined || raw === null) return { name }
   if (Number.isNaN(time)) return problem(event, 400, 'invalid-expires-at', msg('tokens.expiresInvalid'))
   if (time <= Date.now()) return problem(event, 400, 'invalid-expires-at', msg('tokens.expiresPast'))
   return { name, expiresAt: new Date(time).toISOString() }
}

const
   MAX_NAME = 64,
   ISO_RE = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})?)?$/
