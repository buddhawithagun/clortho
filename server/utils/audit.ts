import type { H3Event } from 'h3'

/** Returns the audit identity: token label when token-authenticated, else email or display name. */
export const actorOf = (event: H3Event) => {
   const
      principal = event.context.principal!,
      token = event.context.token
   return token ? `token:${token.name} (${token.createdBy})` : principal.email ?? principal.name
}

/** Appends a timestamped audit entry to the set document, keeping the newest 200. */
export const withAudit = <T extends SetDoc>(doc: T, { set: _, ...entry }: Omit<AuditEntry, 'at'> & { set?: string }): T =>
   ({ ...doc, audit: [...doc.audit ?? [], { at: new Date().toISOString(), ...entry }].slice(-200) })

/** Emits an audit log line for a set mutation. */
export const audit = (event: H3Event, { set, action, actor, kid, detail }: Omit<AuditEntry, 'at'> & { set: string }) =>
   log.info(`audit ${action}`, { kind: 'audit', requestId: event.context.requestId, set, action, actor, kid, detail })
