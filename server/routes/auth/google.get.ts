import { defineEventHandler } from 'nuxt/server'

export default defineEventHandler(event => runAuth(event, 'google', config =>
   defineOAuthGoogleEventHandler({
      config: {
         ...config,
         authorizationURL: 'https://accounts.google.com/o/oauth2/v2/auth',
         tokenURL: 'https://oauth2.googleapis.com/token',
         userURL: 'https://www.googleapis.com/oauth2/v3/userinfo'
      },
      onSuccess: (event, { user, tokens }) => finishAuth(event, config, user, tokens.access_token)
   })(event)))