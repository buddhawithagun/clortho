<template>
   <div role="status" aria-live="polite" class="pointer-events-none fixed right-4 bottom-4 z-50 flex flex-col items-end gap-2">
      <TransitionGroup name="list">
         <div
            v-for="item in toasts" :key="item.id" :role="item.tone === 'error' ? 'alert' : undefined" tabindex="0"
            :class="tones[item.tone]"
            class="pointer-events-auto flex max-w-sm items-start gap-3 rounded-2xl border border-slate-200 bg-white/90 px-4 py-2.5
               text-sm shadow-lg backdrop-blur dark:border-white/10 dark:bg-slate-900/90"
            @keydown.esc="dismiss(item.id)">
            <span class="break-words">{{ item.text }}</span>
            <button
               type="button" :aria-label="t('toast.dismiss')" class="-mr-1 leading-none text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
               @click="dismiss(item.id)">
               ×
            </button>
         </div>
      </TransitionGroup>
   </div>
</template>

<script setup lang="ts">
const
   { toasts, dismiss } = useToast(),
   { t } = useMsg(),
   tones: Record<ToastTone, string> = {
      info: 'text-slate-700 dark:text-slate-200',
      success: 'text-emerald-700 dark:text-emerald-400',
      error: 'text-rose-700 dark:text-rose-400',
   }
</script>
