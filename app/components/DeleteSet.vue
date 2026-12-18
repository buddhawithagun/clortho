<template>
   <div class="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-4">
      <h2 class="text-lg font-semibold tracking-tight text-rose-600 dark:text-rose-400">
         {{ t(collision ? 'deleteSet.headingCopy' : 'deleteSet.heading') }}
      </h2>
      <p class="mt-1 text-sm text-slate-600 dark:text-slate-300">
         {{ t(collision ? 'deleteSet.bodyCopy' : 'deleteSet.body') }}
      </p>
      <form class="mt-3 flex flex-wrap items-end gap-3" @submit.prevent="run" @keydown.esc="cancel">
         <label class="text-sm">
            {{ t('deleteSet.confirmBefore') }} <span class="font-mono">{{ setName }}</span> {{ t('deleteSet.confirmAfter') }}
            <input
               v-model="typed" autocomplete="off" spellcheck="false"
               class="mt-1 block rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono focus:outline-none
                  focus:ring-2 focus:ring-rose-500/50 dark:border-white/10 dark:bg-slate-900">
         </label>
         <button
            :disabled="busy || typed !== setName" :aria-busy="busy"
            :title="t(typed === setName ? 'deleteSet.submitTitle' : 'deleteSet.disabledTitle')"
            class="inline-flex items-center gap-1.5 rounded-xl bg-rose-700 px-4 py-2 text-sm text-white shadow-lg shadow-rose-500/20
               transition-all duration-200 hover:bg-rose-800 disabled:opacity-50">
            <Icon name="lucide:trash-2" aria-hidden="true" />
            {{ t(busy ? 'deleteSet.busy' : 'deleteSet.submit') }}
         </button>
      </form>
      <p v-if="error" role="alert" class="mt-2 text-sm text-rose-600 dark:text-rose-400">{{ error }}</p>
   </div>
</template>

<script setup lang="ts">
const
   { setName, collision } = defineProps<{ setName: string, collision?: boolean }>(),
   typed = ref(''),
   busy = ref(false),
   error = ref(''),
   { toast } = useToast(),
   { t } = useMsg(),

   cancel = () => (typed.value = '', error.value = '', (document.activeElement as HTMLElement | null)?.blur()),

   run = async () => {
      busy.value = true
      error.value = ''
      try {
         await adminFetch(`/api/admin/sets/${setName}`, { method: 'DELETE', body: { confirm: typed.value } })
         toast(t('deleteSet.deleted', { name: setName }), 'success')
         await navigateTo('/admin')
      } catch (e) {
         error.value = (e as Error).message
      } finally {
         busy.value = false
      }
   }
</script>
