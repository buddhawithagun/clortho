import { defineEventHandler } from 'nuxt/server'

export default defineEventHandler(event => runAuth(event, 'github', config =>
   defineOAuthGitHubEventHandler({
      config: {
         ...config,
         authorizationURL: 'https://github.com/login/oauth/authorize',
         tokenURL: 'https://github.com/login/oauth/access_token',
         apiURL: 'https://api.github.com',
         emailRequired: false
      },
      onSuccess: (event, { user, tokens }) => finishAuth(event, config, { ...user }, tokens.access_token)
   })(event)))