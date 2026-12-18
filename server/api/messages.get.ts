export default defineEventHandler(event => (
   setHeader(event, 'cache-control', 'public, max-age=300'),
   messages()
))
