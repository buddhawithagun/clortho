export default defineEventHandler(async event => {
   const valid = validateSetName(getRouterParam(event, 'set') ?? '')
   if (!valid.ok) return problem(event, 400, 'invalid-set-name', msg('name.invalid'), valid.reason)

   const body = await readBody<{ jwks?: string | object, url?: string }>(event).catch(() => undefined)
   if (!body || !body.jwks === !body.url)
      return problem(event, 400, 'invalid-import', msg('import.oneSource'))

   const principal = event.context.principal!
   try {
      const existing = await readSet(valid.name)
      if (existing && !canManageSet(principal, existing))
         return problem(event, 403, 'forbidden', msg('errors.forbidden'), msg('errors.forbiddenHint'))

      const source = await loadSource(body)
      if (!source.ok) return problem(event, 400, 'invalid-import', msg('import.unreadableSource'), source.reason)

      const
         at = new Date().toISOString(),
         have = new Set(existing?.keys.map(k => k.jwk.kid)),
         skipped: ImportResult['skipped'] = [],
         pending: ImportResult['warnings'] = [],
         entries: KeyEntry[] = []
      for (const raw of source.keys) {
         const checked = await checkImportKey(raw)
         if (!checked.ok) {
            skipped.push({ kid: checked.kid, reason: checked.reason })
            continue
         }
         const { jwk } = checked
         if (have.has(jwk.kid)) {
            skipped.push({ kid: jwk.kid, reason: msg('import.exists') })
            continue
         }
         have.add(jwk.kid)
         checked.warn.forEach(reason => pending.push({ kid: jwk.kid, reason }))
         entries.push({
            jwk,
            createdAt: at,
            createdBy: ownershipId(principal),
            owner: principal.email ?? principal.name,
            ownerName: principal.name,
            imported: { ...body.url && { source: body.url }, at }
         })
      }
      if (!entries.length) return { imported: [], skipped, warnings: [] } satisfies ImportResult

      const
         note = (added: string[]) => ({
            action: 'key.import',
            actor: actorOf(event),
            detail: `${added.length} key(s)${body.url ? ` from ${body.url}` : ''}`
         }),
         imported = await persistEntries(valid.name, entries, '', principal, note)
      imported.length && audit(event, { set: valid.name, ...note(imported) })
      entries
         .filter(e => !imported.includes(e.jwk.kid))
         .forEach(e => skipped.push({ kid: e.jwk.kid, reason: msg('import.exists') }))
      return {
         imported,
         skipped,
         warnings: pending.filter(w => imported.includes(w.kid))
      } satisfies ImportResult
   } catch (e) {
      return repoProblem(event, e)
   }
})

const
   isLocal = (url: URL) => url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname),

   loadSource = async (body: { jwks?: string | object, url?: string })
      : Promise<{ ok: true, keys: unknown[] } | { ok: false, reason: string }> => {
      let parsed: unknown, step: MessageKey = 'import.invalidJson'
      try {
         if (body.url) {
            step = 'import.invalidUrl'
            const url = new URL(body.url)
            if (url.protocol !== 'https:' && !isLocal(url)) return { ok: false, reason: msg('import.httpsRequired') }
            step = 'import.fetchFailed'
            const res = await fetch(url, { signal: AbortSignal.timeout(10000), headers: { accept: 'application/json' } })
            if (!res.ok) return { ok: false, reason: msg('import.httpStatus', { status: res.status }) }
            step = 'import.invalidJson'
            parsed = await res.json()
         } else parsed = typeof body.jwks === 'string' ? JSON.parse(body.jwks) : body.jwks
      } catch {
         return { ok: false, reason: msg(step) }
      }
      const doc = parsed as { keys?: unknown, kty?: unknown } | null
      return Array.isArray(doc?.keys)
         ? { ok: true, keys: doc.keys }
         : typeof doc?.kty === 'string'
            ? { ok: true, keys: [doc] }
            : { ok: false, reason: msg('import.badShape') }
   }
