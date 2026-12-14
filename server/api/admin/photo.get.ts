export default defineEventHandler(async event => {
   const photo = await useStorage('data').getItem<{ type: string, data: string }>(`photo:${event.context.principal!.oid}`)
   if (!photo) return setResponseStatus(event, 204), null
   setHeader(event, 'content-type', photo.type)
   setHeader(event, 'cache-control', 'private, max-age=3600')
   return Buffer.from(photo.data, 'base64')
})
