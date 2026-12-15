import { defineEventHandler } from 'nuxt/server'

export default defineEventHandler(event => runAuth(event, 'okta', async config =>
   defineOAuthOidcEventHandler<Record<string, unknown>>({
      config: { ...config, openidConfig: await discoverAuth(config.issuer) },
      onSuccess: (event, { user, tokens }) => finishAuth(event, config, user, tokens.access_token)
   })(event)))