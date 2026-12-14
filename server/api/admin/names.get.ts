export default defineEventHandler(async event => {
   const
      { name } = getQuery(event),
      valid = validateSetName(typeof name === 'string' ? name : '')
   if (!valid.ok) return { available: false, reason: valid.reason }
   try {
      return (await readLive(valid.name)).length
         ? { available: false, reason: `"${valid.name}" is already in use` }
         : { available: true }
   } catch (e) {
      return repoProblem(event, e)
   }
})
