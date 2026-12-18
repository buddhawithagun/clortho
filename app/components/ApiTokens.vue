<template>
   <div class="rounded-2xl bg-white/70 dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 p-4">
      <h2><button
         ref="trigger" :aria-expanded="expanded" :aria-controls="panelId"
         class="inline-flex items-center gap-1.5 text-lg font-semibold tracking-tight transition-colors duration-200
            hover:text-indigo-600 dark:hover:text-indigo-400"
         @click="expanded = !expanded">
         <Icon :name="expanded ? 'lucide:chevron-down' : 'lucide:chevron-right'" aria-hidden="true" />
         {{ t('tokens.title') }}
      </button></h2>
      <Transition name="slide-y">
      <div v-if="expanded" :id="panelId" class="mt-3 space-y-4" @keydown.esc="close">
         <ApiTokenForm :endpoint @created="created" />
         <p v-if="error" role="alert" class="text-sm text-rose-600 dark:text-rose-400">{{ error }}</p>
         <ApiTokenList v-else :tokens @revoke="revoke" />
      </div>
      </Transition>
   </div>
</template>

<script setup lang="ts">
const
   { endpoint, open = false } = defineProps<{ endpoint: string, open?: boolean }>(),
   expanded = ref(open),
   panelId = useId(),
   triggerEl = useTemplateRef<HTMLButtonElement>('trigger'),
   tokens = ref<ApiTokenView[]>([]),
   error = ref(''),
   { toast } = useToast(),
   { t } = useMsg(),

   close = () => {
      expanded.value = false
      triggerEl.value?.focus()
   },

   load = async () => {
      error.value = ''
      try {
         tokens.value = (await adminFetch<{ tokens: ApiTokenView[] }>(endpoint)).tokens
      } catch (e) {
         error.value = (e as Error).message
      }
   },

   created = (name: string) => (toast(t('tokens.createdToast', { name }), 'success'), load()),

   revoke = async (id: string) => {
      try {
         await adminFetch(`${endpoint}/${id}`, { method: 'DELETE' })
         toast(t('tokens.revokedToast'), 'success')
         await load()
      } catch (e) {
         toast((e as Error).message, 'error')
      }
   }

watch(expanded, v => v && load(), { immediate: true })
</script>
