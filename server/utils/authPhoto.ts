import { createHash } from 'node:crypto'
import { identityKey } from './authPolicy'

/** Separates cached photos across providers and issuers, including Microsoft tenants. */
export const photoKey = (principal: Principal) => `photo:${createHash('sha256').update(identityKey(principal)).digest('hex')}`

/** Accepts only fixed Graph or exact provider-owned avatar hosts. */
export const photoURL = (provider: AuthProvider, picture: unknown) => {
   if (provider === 'microsoft') return 'https://graph.microsoft.com/v1.0/me/photos/96x96/$value'
   if (typeof picture !== 'string' || !['google', 'github'].includes(provider)) return
   try {
      const
         url = new URL(picture),
         host = provider === 'google' ? 'lh3.googleusercontent.com' : 'avatars.githubusercontent.com'
      if (url.protocol === 'https:' && url.hostname === host && !url.port && !url.username && !url.password)
         return url.href
   } catch {}
}

/** Downloads bounded raster images without following redirects or forwarding arbitrary credentials. */
export const downloadPhoto = async (provider: AuthProvider, picture: unknown, token: string) => {
   const url = photoURL(provider, picture)
   if (!url) return
   const
      response = await fetch(url, {
         headers: provider === 'microsoft' ? { authorization: `Bearer ${token}` } : {},
         redirect: 'error',
         signal: AbortSignal.timeout(3000)
      }),
      type = response.headers.get('content-type')?.split(';')[0]?.trim(),
      reader = response.body?.getReader(),
      chunks: Uint8Array[] = []
   let size = 0
   try {
      if (!response.ok || !type || !['image/jpeg', 'image/png', 'image/webp'].includes(type) || !reader) return
      while (true) {
         const { done, value } = await reader.read()
         if (done) break
         size += value.byteLength
         if (size > 256 * 1024) return
         chunks.push(value)
      }
      if (size) return { type, data: Buffer.concat(chunks).toString('base64') }
   } finally { await reader?.cancel().catch(() => undefined) }
}

/** Caches optional photos without making an avatar outage block sign-in. */
export const cacheAuthPhoto = async (principal: Principal, picture: unknown, token: string) => {
   try {
      const
         store = useStorage('data'),
         key = photoKey(principal),
         photo = await downloadPhoto(principal.provider, picture, token).catch(() => undefined)
      photo ? await store.setItem(key, photo) : await store.removeItem(key)
   } catch {}
}