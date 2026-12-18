<template>
   <div class="relative">
      <button class="inline-flex items-center gap-1 rounded-xl border border-slate-300 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/5 transition-all duration-200 px-2 py-1 text-xs text-amber-700 dark:text-amber-400"
         :title="t(retireAt ? 'retire.rescheduleTitle' : 'retire.retireTitle')"
         :aria-label="t(retireAt ? 'retire.rescheduleAria' : 'retire.retireAria', { kid })" aria-haspopup="dialog" :aria-expanded="open"
         ref="trigger" @click="open = !open">
         <Icon name="lucide:clock" aria-hidden="true" />
         {{ t(retireAt ? 'retire.reschedule' : 'retire.retire') }}
      </button>
      <Transition name="pop" @after-enter="whenEl?.focus()">
      <div
         v-if="open" role="dialog" :aria-label="t('retire.dialogLabel', { kid })" @keydown.esc="close"
         class="absolute right-0 z-10 mt-1 w-72 origin-top-right rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 shadow-2xl p-3">
         <p class="tracking-tight font-semibold text-sm">{{ t('retire.heading') }}</p>
         <label class="mt-2 block text-sm">
            {{ t('retire.retireAt') }} <span class="text-rose-500" aria-hidden="true">*</span>
            <input
               ref="whenInput" v-model="when" type="datetime-local" required
               :aria-invalid="(!!when && !preview) || !!error || undefined"
               :aria-describedby="[preview ? '' : hintId, error ? errorId : ''].filter(Boolean).join(' ') || undefined"
               class="mt-1 block w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500/50">
         </label>
         <label class="mt-2 block text-sm">
            {{ t('common.reason') }} <span class="text-xs text-slate-400">{{ t('common.optional') }}</span>
            <input
               v-model="reason" type="text" maxlength="280" :placeholder="t('retire.reasonPlaceholder')"
               class="mt-1 block w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500/50">
         </label>
         <p v-if="preview" aria-live="polite" class="mt-2 text-xs text-amber-600 dark:text-amber-400">{{ preview }}</p>
         <p v-else :id="hintId" class="mt-2 text-xs text-slate-500 dark:text-slate-400">{{ t('retire.pickFuture') }}</p>
         <p v-if="error" :id="errorId" role="alert" class="mt-2 text-xs text-rose-600 dark:text-rose-400">{{ error }}</p>
         <p class="mt-2 text-xs text-slate-500 dark:text-slate-400">{{ t('retire.checklist') }}</p>
         <div class="mt-3 flex items-center gap-2">
            <button
               v-if="cancelable" :disabled="busy"
               class="rounded-xl border border-rose-300 px-2 py-1 text-xs text-rose-600 transition-all duration-200 hover:bg-rose-50 disabled:opacity-50
                  dark:border-rose-400/30 dark:text-rose-400 dark:hover:bg-rose-400/10"
               :title="t('retire.cancelRetireTitle')" @click="cancelRetire">
               {{ t('retire.cancelRetire') }}
            </button>
            <div class="ml-auto flex gap-2">
               <button class="rounded-xl border border-slate-300 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/5 transition-all duration-200 px-2 py-1 text-xs" @click="close">{{ t('common.close') }}</button>
               <button
                  :disabled="!preview || busy"
                  class="bg-gradient-to-r from-indigo-700 to-violet-700 text-white hover:from-indigo-800 hover:to-violet-800 rounded-xl shadow-lg shadow-indigo-500/20 transition-all duration-200 disabled:opacity-50 px-2 py-1 text-xs" @click="confirm">
                  {{ t('retire.confirm') }}
               </button>
            </div>
         </div>
      </div>
      </Transition>
   </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{ done: [] }>()

const
   { setName, kid, retireAt } = defineProps<{ setName: string, kid: string, retireAt?: string }>(),
   openKid = useState<string | null>('retire-dialog-open', () => null),
   open = computed({ get: () => openKid.value === kid, set: v => openKid.value = v ? kid : null }),
   triggerEl = useTemplateRef<HTMLButtonElement>('trigger'),
   whenEl = useTemplateRef<HTMLInputElement>('whenInput'),
   hintId = useId(),
   errorId = useId(),
   when = ref(''),
   reason = ref(''),
   busy = ref(false),
   error = ref(''),
   { toast } = useToast(),
   { t } = useMsg(),
   preview = computed(() => {
      const d = when.value ? new Date(when.value) : undefined
      if (!d || Number.isNaN(d.getTime()) || d <= new Date()) return ''
      const hours = Math.round((d.getTime() - Date.now()) / 36e5)
      return t('retire.preview', { at: d.toISOString().replace('T', ' ').slice(0, 16), hours })
   }),
   cancelable = computed(() => !!retireAt && new Date(retireAt) > new Date()),

   close = () => (open.value = false, triggerEl.value?.focus()),

   send = async (request: () => Promise<unknown>, done: string) => {
      busy.value = true
      error.value = ''
      try {
         await request()
         toast(done, 'success')
         close()
         emit('done')
      } catch (e) {
         error.value = (e as Error).message
      } finally {
         busy.value = false
      }
   },

   confirm = () => send(() => adminFetch(`/api/admin/sets/${setName}/keys/${encodeURIComponent(kid)}/retire`, {
      method: 'POST',
      body: { retireAt: new Date(when.value).toISOString(), ...reason.value.trim() && { reason: reason.value } }
   }), t('retire.scheduled')),

   cancelRetire = () => send(() => adminFetch(`/api/admin/sets/${setName}/keys/${encodeURIComponent(kid)}/retire`, { method: 'DELETE' }), t('retire.canceled'))
</script>
