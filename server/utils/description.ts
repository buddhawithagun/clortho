/** Maximum length of a set description. */
export const MAX_DESCRIPTION = 280

/** Normalizes an optional set description; undefined means invalid input. */
export const parseDescription = (raw: unknown): string | undefined =>
   raw === undefined || raw === null
      ? ''
      : typeof raw === 'string' && raw.trim().length <= MAX_DESCRIPTION
         ? raw.trim()
         : undefined
