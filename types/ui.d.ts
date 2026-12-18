declare global {
   type ToastTone = 'info' | 'success' | 'error'

   type Toast = { id: string, text: string, tone: ToastTone, detail?: string }
}

export {}
