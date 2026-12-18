<template>
   <div class="rounded-2xl bg-white/70 dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 p-4">
      <h2><button
         ref="trigger" :aria-expanded="open" :aria-controls="formId" :title="t('import.headingTitle')"
         class="inline-flex items-center gap-1.5 text-lg font-semibold tracking-tight transition-colors duration-200
            hover:text-indigo-600 dark:hover:text-indigo-400"
         @click="open = !open">
         <Icon :name="open ? 'lucide:chevron-down' : 'lucide:chevron-right'" aria-hidden="true" />
         {{ t('import.heading') }}
      </button></h2>
      <Transition name="slide-y" @after-enter="urlEl?.focus()">
      <form
         v-if="open" :id="formId" class="mt-3 space-y-3" :aria-label="t('import.formLabel')"
         @submit.prevent="run" @keydown.esc="cancel">
         <label class="block text-sm">
            {{ t('import.urlLabel') }}
            <span
               class="mt-1 flex w-full items-center rounded-xl border border-slate-300 text-sm dark:border-white/10
                  focus-within:ring-2 focus-within:ring-indigo-500/50">
               <span class="select-none pl-3 text-slate-500 dark:text-slate-400" aria-hidden="true">https://</span>
               <input
                  ref="urlInput" v-model="url" type="text" inputmode="url" autocomplete="off" spellcheck="false"
                  :placeholder="t('import.urlPlaceholder')" :aria-invalid="(!!error && !!url.trim()) || undefined"
                  :aria-describedby="error && url.trim() ? errorId : undefined"
                  class="min-w-0 flex-1 bg-transparent py-2 pr-3 focus:outline-none">
            </span>
         </label>
         <label class="block text-sm">
            {{ t('import.pasteLabel') }}
            <textarea
               v-model="jwks" rows="5" :disabled="!!url.trim()" :placeholder="t('import.pastePlaceholder')"
               :aria-invalid="(!!error && !url.trim()) || undefined"
               :aria-describedby="url.trim() ? hintId : error ? errorId : undefined"
               class="mt-1 w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 font-mono text-xs
                  disabled:opacity-50 dark:border-white/10" />
            <span v-if="url.trim()" :id="hintId" class="block text-xs text-slate-500 dark:text-slate-400">{{ t('import.clearUrlHint') }}</span>
         </label>
         <div class="flex gap-2">
            <button
               :disabled="busy || empty" :aria-busy="busy" :title="t('import.submitTitle')"
               class="inline-flex items-center gap-1.5 bg-gradient-to-r from-indigo-700 to-violet-700 text-white hover:from-indigo-800 hover:to-violet-800 rounded-xl shadow-lg shadow-indigo-500/20 transition-all duration-200 disabled:opacity-50 px-4 py-2 text-sm">
               <Icon :name="busy ? 'lucide:loader-circle' : 'lucide:download'" :class="{ 'animate-spin': busy }" aria-hidden="true" />
               {{ t(busy ? 'import.busy' : 'import.submit') }}
            </button>
            <button
               type="button" :title="t('import.cancelTitle')"
               class="rounded-xl border border-slate-300 px-4 py-2 text-sm dark:border-white/10" @click="cancel">
               {{ t('common.cancel') }}
            </button>
         </div>
      </form>
      </Transition>
      <Transition name="fade">
      <p v-if="error" :id="errorId" role="alert" class="mt-2 text-sm text-rose-600 dark:text-rose-400">{{ error }}</p>
      <div v-else-if="result" role="status" class="mt-2 text-sm">
         <p class="text-emerald-600 dark:text-emerald-400">{{ t('import.imported', { count: result.imported.length }) }}</p>
         <ul v-if="result.skipped.length" class="mt-1 space-y-0.5 text-xs text-amber-600 dark:text-amber-400">
            <li v-for="s in result.skipped" :key="s.kid">
               {{ t('import.skipped') }} <span class="font-mono">{{ s.kid }}</span>: {{ s.reason }}
            </li>
         </ul>
         <ul v-if="result.warnings?.length" class="mt-1 space-y-0.5 text-xs text-amber-600 dark:text-amber-400">
            <li v-for="w in result.warnings" :key="`${w.kid}:${w.reason}`">
               {{ t('import.warning') }} <span class="font-mono">{{ w.kid }}</span>: {{ w.reason }}
            </li>
         </ul>
      </div>
      </Transition>
   </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{ done: [] }>()

const
   { setName } = defineProps<{ setName: string }>(),
   open = ref(false),
   formId = useId(),
   hintId = useId(),
   errorId = useId(),
   triggerEl = useTemplateRef<HTMLButtonElement>('trigger'),
   urlEl = useTemplateRef<HTMLInputElement>('urlInput'),
   url = ref(''),
   jwks = ref(''),
   busy = ref(false),
   error = ref(''),
   result = ref<ImportResult>(),
   empty = computed(() => !url.value.trim() && !jwks.value.trim()),
   { toast, queue } = useToast(),
   { t } = useMsg(),

   cancel = () => {
      open.value = false
      url.value = jwks.value = error.value = ''
      triggerEl.value?.focus()
   },

   run = async () => {
      busy.value = true
      error.value = ''
      result.value = undefined
      try {
         const res = await adminFetch<ImportResult>(`/api/admin/sets/${setName}/import`, {
            method: 'POST',
            body: url.value.trim() ? { url: `https://${url.value.trim()}` } : { jwks: jwks.value }
         })
         res.skipped.length || res.warnings?.length
            ? result.value = res
            : (res.imported.length ? queue : toast)(t('import.imported', { count: res.imported.length }), 'success')
         url.value = jwks.value = ''
         res.imported.length && emit('done')
      } catch (e) {
         error.value = (e as Error).message
      } finally {
         busy.value = false
      }
   }

watch(url, v => /^\s*https?:\/\//i.test(v) && (url.value = v.replace(/^\s*https?:\/\//i, '')))
</script>
