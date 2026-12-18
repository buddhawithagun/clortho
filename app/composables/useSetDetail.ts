/** Loads and refreshes one set's keys. */
export const useSetDetail = (setName: string) => {
   const
      detail = ref<SetDetailResponse>(),
      exists = ref(true),
      collision = ref(false),
      error = ref(''),

      refresh = async () => {
         error.value = ''
         collision.value = false
         try {
            detail.value = await adminFetch<SetDetailResponse>(`/api/admin/sets/${setName}`)
            exists.value = true
         } catch (e) {
            const { message, cause } = e as Error
            collision.value = cause === 'urn:jwks:error:name-collision'
            cause === 'urn:jwks:error:unknown-set'
               ? (detail.value = { setName, description: '', keys: [], owner: null, admins: [], canManage: true }, exists.value = false)
               : error.value = message
         }
      }

   return { detail, exists, collision, error, refresh }
}
