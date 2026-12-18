/** True when a set-scoped token may call this method and path on its own set. */
export const setTokenAllows = (method: string, path: string, set: string) => {
   const rest = path.startsWith(`/api/admin/sets/${set}`) ? path.slice(`/api/admin/sets/${set}`.length) : undefined
   return rest !== undefined && ROUTES.some(([m, re]) => m === method && re.test(rest))
}

/** True when the principal is the synthetic principal of a token scoped to this set. */
export const isSetTokenFor = (principal: Principal, set: string) =>
   principal.provider === 'oidc' && principal.issuer === `clortho:token:${set}` && principal.id.startsWith('token:')

const ROUTES: [string, RegExp][] = [
   ['GET', /^\/?$/],
   ['POST', /^\/generate$/],
   ['POST', /^\/import$/],
   ['POST', /^\/keys\/[^/]+\/retire$/],
   ['DELETE', /^\/keys\/[^/]+\/retire$/],
   ['POST', /^\/keys\/[^/]+\/revoke$/]
]
