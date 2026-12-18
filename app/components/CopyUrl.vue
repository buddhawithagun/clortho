<template>
   <div class="flex items-center gap-2">
      <span class="w-24 shrink-0 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">{{ label }}</span>
      <a :href="url" target="_blank" rel="noopener" :title="`Open ${label} URL in a new tab`" class="min-w-0 flex-1 truncate font-mono text-sm text-indigo-600 hover:underline dark:text-indigo-400">
         {{ url }}
      </a>
      <button
         class="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-xs transition-all
            duration-200 hover:bg-slate-100 dark:border-white/10 dark:hover:bg-white/5"
         :class="status === 'Copy failed' && 'border-rose-400 text-rose-600 dark:border-rose-400/50 dark:text-rose-400'"
         :aria-label="`Copy ${label} URL`" :title="`Copy ${label} URL`" @click="copy">
         <Icon :name="status === 'Copied' ? 'lucide:check' : status ? 'lucide:x' : 'lucide:copy'" aria-hidden="true" />
         {{ status || 'Copy' }}
      </button>
      <span role="status" class="sr-only">{{ status }}</span>
   </div>
</template>

<script setup lang="ts">
const
   { label, url } = defineProps<{ label: string, url: string }>(),
   status = ref(''),

   copy = async () => {
      try {
         await navigator.clipboard.writeText(url)
         status.value = 'Copied'
      } catch {
         status.value = 'Copy failed'
      }
      setTimeout(() => status.value = '', 1500)
   }
</script>
