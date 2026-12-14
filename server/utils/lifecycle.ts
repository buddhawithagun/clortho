/** Lifecycle state of a key entry at the given instant. */
export const lifecycleAt = (entry: KeyEntry, now: Date): KeyLifecycle =>
   entry.revokedAt
      ? 'revoked'
      : !entry.retireAt
         ? 'active'
         : new Date(entry.retireAt) > now
            ? 'retiring'
            : 'retired'

/** Whether a key entry is publicly served at the given instant. */
export const isServedAt = (entry: KeyEntry, now: Date): boolean =>
   !entry.revokedAt && (!entry.retireAt || new Date(entry.retireAt) > now)

/** Seconds until the nearest future retirement deadline among served keys, or undefined. */
export const nearestDeadlineSeconds = (keys: KeyEntry[], now: Date): number | undefined => {
   const deadlines = keys
      .filter(k => isServedAt(k, now) && k.retireAt)
      .map(k => Math.floor((new Date(k.retireAt!).getTime() - now.getTime()) / 1000))
      .filter(s => s > 0)
   return deadlines.length ? Math.min(...deadlines) : undefined
}

/** Cache max-age: ≤300s, capped at the nearest retirement deadline. */
export const cacheMaxAge = (keys: KeyEntry[], now: Date): number => {
   const deadline = nearestDeadlineSeconds(keys, now)
   return deadline === undefined ? 300 : Math.max(0, Math.min(300, deadline))
}
