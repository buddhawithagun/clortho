/** Debounced live availability check for a set name; stale responses are dropped. */
export const useNameCheck = (name: Ref<string>, current?: string) => {
   const
      state = ref<'idle' | 'checking' | 'available' | 'unavailable' | 'error'>('idle'),
      reason = ref(''),
      target = computed(() => name.value.trim().toLowerCase())

   let timer: ReturnType<typeof setTimeout> | undefined, seq = 0

   watch(target, value => {
      clearTimeout(timer)
      const ticket = ++seq
      reason.value = ''
      if (!value || value === current) return state.value = 'idle'
      state.value = 'checking'
      timer = setTimeout(async () => {
         try {
            const result = await adminFetch<{ available: boolean, reason?: string }>(
               '/api/admin/names', { query: { name: value } })
            if (ticket !== seq) return
            state.value = result.available ? 'available' : 'unavailable'
            reason.value = result.reason ?? ''
         } catch (e) {
            if (ticket !== seq) return
            state.value = 'error'
            reason.value = (e as Error).message
         }
      }, 350)
   })

   onScopeDispose(() => clearTimeout(timer))
   return { state, reason, target, available: computed(() => state.value === 'available') }
}
