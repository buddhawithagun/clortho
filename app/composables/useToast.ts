/** Global toasts: `toast(text, tone, detail?)` shows a message for 5s, `dismiss(id)` removes it early. */
export const useToast = () => {
   const
      toasts = useState<Toast[]>('toasts', () => []),

      dismiss = (id: string) => toasts.value = toasts.value.filter(t => t.id !== id),

      toast = (text: string, tone: ToastTone = 'info', detail?: string) => {
         const id = crypto.randomUUID()
         toasts.value = [...toasts.value, { id, text, tone, detail }]
         import.meta.client && setTimeout(() => dismiss(id), 5000)
      }

   return { toasts, toast, dismiss }
}
