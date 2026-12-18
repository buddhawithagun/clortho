<template>
   <div>
      <form class="flex flex-wrap items-end gap-2" :aria-label="t('tokens.title')" @submit.prevent="run">
         <label class="block text-sm">
            {{ t('tokens.nameLabel') }}
            <input
               v-model="name" type="text" required autocomplete="off" spellcheck="false"
               class="mt-1 block rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-white/10">
         </label>
         <div class="text-sm">
            <label for="token-expiry" class="block">{{ t('tokens.expires') }}</label>
            <select
               id="token-expiry" v-model="days"
               class="mt-1 block rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-white/10">
               <option v-for="d in [30, 90, 180, 365]" :key="d" :value="d">{{ t(`tokens.expiry.d${d}` as MessageKey) }}</option>
               <option :value="0">{{ t('tokens.expiry.never') }}</option>
            </select>
         </div>
         <button
            :disabled="busy || !name.trim()" :aria-busy="busy"
            class="inline-flex items-center gap-1.5 bg-gradient-to-r from-indigo-700 to-violet-700 text-white hover:from-indigo-800 hover:to-violet-800 rounded-xl shadow-lg shadow-indigo-500/20 transition-all duration-200 disabled:opacity-50 px-4 py-2 text-sm">
            <Icon :name="busy ? 'lucide:loader-circle' : 'lucide:plus'" :class="{ 'animate-spin': busy }" aria-hidden="true" />
            {{ t('tokens.create') }}
         </button>
      </form>
      <p v-if="error" role="alert" class="mt-2 text-sm text-rose-600 dark:text-rose-400">{{ error }}</p>
      <Transition name="fade">
      <div
         v-if="secret" role="status"
         class="mt-3 space-y-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm dark:border-amber-500/30 dark:bg-amber-500/10">
         <p class="font-medium text-amber-700 dark:text-amber-400">{{ t('tokens.onceWarning') }}</p>
         <code class="block break-all font-mono text-xs">{{ secret }}</code>
         <div class="flex gap-2">
            <button
               type="button" class="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-1 text-xs dark:border-white/10"
               @click="copy">
               <Icon name="lucide:copy" aria-hidden="true" />
               {{ t('tokens.copy') }}
            </button>
            <button
               type="button" class="rounded-xl border border-slate-300 px-3 py-1 text-xs dark:border-white/10"
               @click="secret = ''">
               {{ t('tokens.dismiss') }}
            </button>
         </div>
      </div>
      </Transition>
   </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{ created: [name: string] }>()

const
   { endpoint } = defineProps<{ endpoint: string }>(),
   name = ref(''),
   days = ref(180),
   secret = ref(''),
   busy = ref(false),
   error = ref(''),
   { toast } = useToast(),
   { t } = useMsg(),

   copy = async () => (await navigator.clipboard.writeText(secret.value), toast(t('tokens.copied'), 'success')),

   run = async () => {
      busy.value = true
      error.value = ''
      try {
         const res = await adminFetch<{ id: string, token: string }>(endpoint, {
            method: 'POST',
            body: { name: name.value.trim(), expiresAt: days.value ? new Date(Date.now() + days.value * 86400000).toISOString() : undefined }
         })
         secret.value = res.token
         emit('created', name.value.trim())
         name.value = ''
         days.value = 180
      } catch (e) {
         error.value = (e as Error).message
      } finally {
         busy.value = false
      }
   }
</script>
