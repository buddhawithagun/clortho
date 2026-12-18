/** Replaces `{name}` tokens in a template with vars; unknown tokens are left as-is. */
export const interpolate = (template: string, vars?: Record<string, string | number>) =>
   vars
      ? template.replace(/\{(\w+)\}/g, (token, name: string) => Object.hasOwn(vars, name) ? String(vars[name]) : token)
      : template

/** Resolves a dotted key against a nested object; returns the string leaf or undefined. */
export const lookup = (obj: unknown, dottedKey: string) => {
   const value = dottedKey.split('.').reduce<unknown>(
      (node, key) => node && typeof node === 'object' ? (node as Record<string, unknown>)[key] : undefined,
      obj
   )
   return typeof value === 'string' ? value : undefined
}
