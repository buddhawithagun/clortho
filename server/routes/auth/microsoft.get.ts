import { defineEventHandler } from 'nuxt/server'

export default defineEventHandler(event => runAuth(event, 'microsoft', config =>
   defineOAuthMicrosoftEventHandler({
      config: {
         ...config,
         authorizationURL: `https://login.microsoftonline.com/${config.tenant}/oauth2/v2.0/authorize`,
         tokenURL: `https://login.microsoftonline.com/${config.tenant}/oauth2/v2.0/token`,
         userURL: 'https://graph.microsoft.com/v1.0/me'
      },
      onSuccess: (event, { user, tokens }) => finishAuth(event, config, user, tokens.access_token)
   })(event)))
