/** Structured logger. Honors LOG_LEVEL and calls the 'clortho:log' Nitro hook per entry. */
export const log = {
   debug: (msg: string, fields?: Record<string, unknown>) => emit('debug', msg, fields),
   info: (msg: string, fields?: Record<string, unknown>) => emit('info', msg, fields),
   warn: (msg: string, fields?: Record<string, unknown>) => emit('warn', msg, fields),
   error: (msg: string, fields?: Record<string, unknown>) => emit('error', msg, fields)
}

const
   RANK: Record<LogLevel, number> = { debug: 0, info: 1, warn: 2, error: 3 },
   COLORS = { debug: 90, info: 36, warn: 33, error: 31, audit: 35 },
   EMOJI = { debug: '🔍', info: 'ℹ️ ', warn: '⚠️ ', error: '❌', audit: '📝' },
   threshold = RANK[process.env.LOG_LEVEL as LogLevel] ?? RANK.info,

   paint = (code: number, s: string) => `\x1b[${code}m${s}\x1b[0m`,

   show = (v: unknown) => {
      if (typeof v !== 'object' || v === null) return String(v)
      if (v instanceof Error) return JSON.stringify(v.message)
      try { return JSON.stringify(v) } catch { return String(v) }
   },

   format = ({ ts, level, msg, ...fields }: LogEntry) => {
      const
         kind = fields.kind === 'audit' ? 'audit' : level,
         pairs = Object.entries(fields).map(([k, v]) => `${k}=${show(v)}`).join(' ')
      return [
         paint(2, ts),
         EMOJI[kind],
         paint(COLORS[kind], kind.toUpperCase().padEnd(5)),
         msg,
         pairs && paint(2, pairs)
      ].filter(Boolean).join(' ')
   },

   emit = (level: LogLevel, msg: string, fields?: Record<string, unknown>) => {
      if (RANK[level] < threshold) return
      const
         entry: LogEntry = { ts: new Date().toISOString(), level, msg, ...fields },
         line = `${format(entry)}\n`
      RANK[level] >= RANK.warn ? process.stderr.write(line) : process.stdout.write(line)
      try { Promise.resolve(useNitroApp().hooks.callHook('clortho:log', entry)).catch(() => {}) } catch {}
   }
