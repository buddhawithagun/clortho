/** Loads and refreshes one set's keys, toasting the served JWKS diff when asked. */
export const useSetDetail = (setName: string) => {
   const
      detail = ref<SetDetailResponse>(),
      exists = ref(true),
      collision = ref(false),
      error = ref(''),
      { toast, take } = useToast(),
      { t } = useMsg(),

      served = (d?: SetDetailResponse) => (d?.keys ?? []).filter(k => k.served).map(k => k.jwk.kid),

      announce = (before: string[], after: string[], label: { text: string, tone: ToastTone } | null) => {
         const
            added = after.filter(k => !before.includes(k)).length,
            removed = before.filter(k => !after.includes(k)).length,
            line = added && removed
               ? t('jwks.changedBoth', { added, removed })
               : added
                  ? t(added === 1 ? 'jwks.addedOne' : 'jwks.addedMany', { count: added })
                  : removed
                     ? t(removed === 1 ? 'jwks.removedOne' : 'jwks.removedMany', { count: removed })
                     : undefined
         label
            ? toast(label.text, label.tone, line)
            : line && toast(t(added ? 'jwks.updatedTitle' : 'jwks.retiredTitle'), added ? 'success' : 'info', line)
      },

      refresh = async (notify = false) => {
         const
            before = served(detail.value),
            label = notify ? take() : null
         error.value = ''
         collision.value = false
         try {
            detail.value = await adminFetch<SetDetailResponse>(`/api/admin/sets/${setName}`)
            exists.value = true
            notify && announce(before, served(detail.value), label)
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
