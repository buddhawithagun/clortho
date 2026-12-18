/** Loads and refreshes one set's keys, toasting the served JWKS diff when asked. */
export const useSetDetail = (setName: string) => {
   const
      detail = ref<SetDetailResponse>(),
      exists = ref(true),
      collision = ref(false),
      error = ref(''),
      { toast } = useToast(),
      { t } = useMsg(),

      served = (d?: SetDetailResponse) => (d?.keys ?? []).filter(k => k.served).map(k => k.jwk.kid),

      short = (kids: string[]) => kids.map(k => k.length > 8 ? `${k.slice(0, 8)}…` : k).join(', '),

      announce = (before: string[], after: string[]) => {
         const
            added = after.filter(k => !before.includes(k)),
            removed = before.filter(k => !after.includes(k))
         added.length || removed.length
            ? toast(t('jwks.diff', {
               changes: [
                  added.length && `+${short(added)}`,
                  removed.length && `−${short(removed)}`,
               ].filter(Boolean).join(' · ')
            }), 'success')
            : toast(t('jwks.unchanged'))
      },

      refresh = async (notify = false) => {
         const before = served(detail.value)
         error.value = ''
         collision.value = false
         try {
            detail.value = await adminFetch<SetDetailResponse>(`/api/admin/sets/${setName}`)
            exists.value = true
            notify && announce(before, served(detail.value))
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
