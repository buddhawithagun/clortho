import type { H3Event } from 'h3'

/** Sets status and problem+json headers, returns the RFC 9457 body for the handler to return. */
export const problem = (event: H3Event, status: number, code: string, title: string, detail?: string): ProblemDetail => {
   setResponseStatus(event, status)
   setHeader(event, 'content-type', 'application/problem+json')
   setHeader(event, 'cache-control', 'no-store')
   return { type: `urn:jwks:error:${code}`, title, status, ...detail ? { detail } : {} }
}
