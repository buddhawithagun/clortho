<template>
   <div class="relative">
      <button
         class="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-rose-700 to-red-700 px-2 py-1 text-xs text-white
            shadow-lg shadow-rose-500/20 transition-all duration-200 hover:from-rose-800 hover:to-red-800"
         :disabled="busy" :aria-busy="busy" aria-haspopup="dialog" :aria-expanded="open"
         :title="t('revoke.title')"
         :aria-label="t('revoke.aria', { kid })" ref="trigger" @click="open = !open">
         <Icon name="lucide:ban" aria-hidden="true" />
         {{ t('revoke.button') }}
      </button>
      <Transition name="pop" @after-enter="reasonEl?.focus()">
      <div
         v-if="open" role="dialog" :aria-label="t('revoke.dialogLabel', { kid })" @keydown.esc="close"
         class="absolute right-0 z-10 mt-1 w-72 origin-top-right rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl
            dark:border-white/10 dark:bg-slate-900">
         <p class="text-sm font-semibold tracking-tight">{{ t('revoke.heading') }}</p>
         <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">{{ t('revoke.warning') }}</p>
         <label class="mt-2 block text-sm">
            {{ t('common.reason') }} <span class="text-xs text-slate-400">{{ t('common.optional') }}</span>
            <input
               ref="reasonInput" v-model="reason" type="text" maxlength="280" :placeholder="t('revoke.reasonPlaceholder')"
               class="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 focus:outline-none
                  focus:ring-2 focus:ring-rose-500/50 dark:border-white/10 dark:bg-slate-900">
         </label>
         <p v-if="error" role="alert" class="mt-2 text-xs text-rose-600 dark:text-rose-400">{{ error }}</p>
         <div class="mt-3 flex justify-end gap-2">
            <button class="rounded-xl border border-slate-300 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/5 transition-all duration-200 px-2 py-1 text-xs" @click="close">{{ t('common.close') }}</button>
            <button
               :disabled="busy" :aria-busy="busy"
               class="rounded-xl bg-rose-700 px-2 py-1 text-xs text-white shadow-lg shadow-rose-500/20
                  transition-all duration-200 hover:bg-rose-800 disabled:opacity-50" @click="confirm">
               {{ t('revoke.confirm') }}
            </button>
         </div>
      </div>
      </Transition>
   </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{ done: [] }>()

const
   { setName, kid } = defineProps<{ setName: string, kid: string }>(),
   openKid = useState<string | null>('revoke-dialog-open', () => null),
   open = computed({ get: () => openKid.value === kid, set: v => openKid.value = v ? kid : null }),
   triggerEl = useTemplateRef<HTMLButtonElement>('trigger'),
   reasonEl = useTemplateRef<HTMLInputElement>('reasonInput'),
   reason = ref(''),
   busy = ref(false),
   error = ref(''),
   { toast } = useToast(),
   { t } = useMsg(),

   close = () => (open.value = false, triggerEl.value?.focus()),

   confirm = async () => {
      busy.value = true
      error.value = ''
      try {
         await adminFetch(`/api/admin/sets/${setName}/keys/${encodeURIComponent(kid)}/revoke`, {
            method: 'POST',
            body: { ...reason.value.trim() && { reason: reason.value } }
         })
         toast(t('toast.keyRevoked'), 'success')
         close()
         emit('done')
      } catch (e) {
         error.value = (e as Error).message
      } finally {
         busy.value = false
      }
   }
</script>
