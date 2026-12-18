declare module 'h3' {
   interface H3EventContext {
      principal?: Principal
      requestId?: string
      messages?: Messages
      tokenScope?: TokenScope
      token?: ApiToken
   }
}

export {}
