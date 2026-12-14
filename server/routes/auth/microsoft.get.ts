import { createError, sendRedirect } from 'nuxt/server'

const cachePhoto = async (oid: string, token: string) => {
   const
      store = useStorage('data'),
      res = await fetch('https://graph.microsoft.com/v1.0/me/photos/96x96/$value', {
         headers: { authorization: `Bearer ${token}` }
      }).catch(() => undefined)
   res?.ok
      ? await store.setItem(`photo:${oid}`, {
         type: res.headers.get('content-type') ?? 'image/jpeg',
         data: Buffer.from(await res.arrayBuffer()).toString('base64')
      })
      : await store.removeItem(`photo:${oid}`)
}

export default defineOAuthMicrosoftEventHandler({
   config: {
      clientId: process.env.MICROSOFT_CLIENT_ID,
      clientSecret: process.env.MICROSOFT_CLIENT_SECRET,
      tenant: process.env.MICROSOFT_TENANT_ID
   },
   onSuccess: async (event, { user, tokens }) => {
      await setUserSession(event, {
         user: {
            oid: user.id,
            tid: process.env.MICROSOFT_TENANT_ID!,
            name: user.displayName ?? user.id,
            email: user.mail ?? user.userPrincipalName
         }
      })
      await cachePhoto(user.id, tokens.access_token)
      return sendRedirect(event, '/admin')
   },
   onError: () => { throw createError({ statusCode: 401, statusMessage: 'Sign-in failed' }) }
})
