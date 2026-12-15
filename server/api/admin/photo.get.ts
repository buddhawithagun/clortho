export default defineEventHandler(async event => {
   const photo = await useStorage('data').getItem<{ type: string, data: string }>(photoKey(event.context.principal!))
   if (!photo) return setResponseStatus(event, 204), null
   setHeader(event, 'content-type', photo.type)
   setHeader(event, 'cache-control', 'no-store')
   setHeader(event, 'x-content-type-options', 'nosniff')
   return Buffer.from(photo.data, 'base64')
})
