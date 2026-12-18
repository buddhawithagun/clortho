/**
 * Global toast queue: `toast(text, tone, detail?)` shows a message for 5s, `dismiss(id)` removes it early.
 * `queue(text, tone)` holds an action label until the next notifying refresh `take()`s it, so one action = one toast.
 */
export const useToast = () => {
   const
      toasts = useState<Toast[]>('toasts', () => []),
      pending = useState<{ text: string, tone: ToastTone } | null>('toast-pending', () => null),

      dismiss = (id: string) => toasts.value = toasts.value.filter(t => t.id !== id),

      toast = (text: string, tone: ToastTone = 'info', detail?: string) => {
         const id = crypto.randomUUID()
         toasts.value = [...toasts.value, { id, text, tone, detail }]
         import.meta.client && setTimeout(() => dismiss(id), 5000)
      },

      queue = (text: string, tone: ToastTone = 'success') => pending.value = { text, tone },

      take = () => {
         const label = pending.value
         pending.value = null
         return label
      }

   return { toasts, toast, dismiss, queue, take }
}
