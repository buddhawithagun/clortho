<template>
   <div role="status" aria-live="polite" class="pointer-events-none fixed right-6 bottom-6 z-50 w-80 max-w-[calc(100vw-3rem)]">
      <TransitionGroup name="toast" tag="div" class="relative flex flex-col gap-3">
         <div
            v-for="item in toasts" :key="item.id" :role="item.tone === 'error' ? 'alert' : undefined" tabindex="0"
            :class="tones[item.tone].bar"
            class="pointer-events-auto flex items-start gap-3 rounded-xl border-l-4 bg-white px-4 py-3 text-sm shadow-2xl ring-1
               ring-slate-900/10 dark:bg-neutral-900 dark:ring-white/10"
            @keydown.esc="dismiss(item.id)">
            <Icon :name="tones[item.tone].icon" :class="tones[item.tone].text" class="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            <div class="min-w-0 flex-1">
               <p class="font-medium break-words text-slate-900 dark:text-white">{{ item.text }}</p>
               <p v-if="item.detail" class="mt-0.5 font-mono text-xs break-all text-neutral-600 dark:text-neutral-400">{{ item.detail }}</p>
            </div>
            <button
               type="button" :aria-label="t('toast.dismiss')"
               class="-mt-0.5 -mr-1 rounded-md p-0.5 text-slate-400 transition-colors hover:text-slate-700 focus-visible:ring-2
                  focus-visible:ring-indigo-500 focus-visible:outline-none dark:hover:text-slate-200"
               @click="dismiss(item.id)">
               <Icon name="lucide:x" class="size-4" aria-hidden="true" />
            </button>
         </div>
      </TransitionGroup>
   </div>
</template>

<script setup lang="ts">
const
   { toasts, dismiss } = useToast(),
   { t } = useMsg(),
   tones: Record<ToastTone, { bar: string, text: string, icon: string }> = {
      info: { bar: 'border-l-indigo-500', text: 'text-indigo-500', icon: 'lucide:info' },
      success: { bar: 'border-l-emerald-500', text: 'text-emerald-500', icon: 'lucide:circle-check' },
      error: { bar: 'border-l-rose-600', text: 'text-rose-600', icon: 'lucide:triangle-alert' },
   }
</script>
