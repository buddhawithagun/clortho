/** Loads and refreshes one set's keys, capturing before/after JWKS snapshots for the change lens. */
export const useSetDetail = (setName: string) => {
   const
      detail = ref<SetDetailResponse>(),
      exists = ref(true),
      collision = ref(false),
      error = ref(''),
      lens = ref<{ before: PublicJwk[], after: PublicJwk[] }>(),

      served = (d?: SetDetailResponse) => (d?.keys ?? []).filter(k => k.served).map(k => k.jwk),

      refresh = async (captureLens = false) => {
         const before = served(detail.value)
         error.value = ''
         collision.value = false
         try {
            detail.value = await adminFetch<SetDetailResponse>(`/api/admin/sets/${setName}`)
            exists.value = true
            captureLens && (lens.value = { before, after: served(detail.value) })
         } catch (e) {
            const message = (e as Error).message
            collision.value = (e as Error).cause === 'urn:jwks:error:name-collision'
            message === 'Set not found'
               ? (detail.value = { setName, description: '', keys: [] }, exists.value = false)
               : error.value = message
         }
      }

   return { detail, exists, collision, error, lens, refresh }
}
