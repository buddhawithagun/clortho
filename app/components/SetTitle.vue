<template>
   <div class="min-w-0 flex-1">
      <Transition name="fade" mode="out-in" @after-enter="focusEntered">
      <form v-if="editing" ref="form" class="flex items-start gap-2" :aria-label="t('rename.label')" @submit.prevent="run" @keydown.esc="cancel">
         <h1 class="sr-only">{{ setName }}</h1>
         <NameInput v-model="to" v-model:available="free" :current="setName" large :label="t('rename.newName')" class="min-w-0 flex-1"
            :hint="t('rename.hint')" />
         <button
            :disabled="busy || !free" :aria-busy="busy" :title="t('rename.submitTitle')"
            class="mt-1.5 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-700 to-violet-700 px-3 py-1.5
               text-sm text-white transition-all duration-200 hover:from-indigo-800 hover:to-violet-800 disabled:opacity-50">
            <Icon name="lucide:check" aria-hidden="true" />
            {{ t(busy ? 'rename.busy' : 'rename.submit') }}
         </button>
         <button type="button" :title="t('rename.cancelTitle')" class="mt-1.5 rounded-xl px-3 py-1.5 text-sm text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5" @click="cancel">
            {{ t('common.cancel') }}
         </button>
      </form>
      <h1 v-else class="group flex items-center gap-2 mb-4">
         <span class="truncate font-mono text-3xl font-semibold tracking-tight text-indigo-600 dark:text-indigo-400">{{ setName }}</span>
         <button
            v-if="renamable" ref="trigger" :aria-label="t('rename.label')" :title="t('rename.triggerTitle')"
            class="rounded-lg p-1 text-slate-400 opacity-0 transition-opacity duration-200 hover:text-indigo-600
               focus-visible:opacity-100 group-hover:opacity-100 dark:hover:text-indigo-400"
            @click="edit">
            <Icon name="lucide:pencil" class="size-5" />
         </button>
      </h1>
      </Transition>
      <Transition name="fade">
      <p v-if="error" role="alert" class="mt-1 mb-3 text-sm text-rose-600 dark:text-rose-400">{{ error }}</p>
      </Transition>
   </div>
</template>

<script setup lang="ts">
const
   { setName, renamable } = defineProps<{ setName: string, renamable: boolean }>(),
   editing = ref(false),
   to = ref(''),
   free = ref(false),
   busy = ref(false),
   error = ref(''),
   { toast } = useToast(),
   { t } = useMsg(),
   formEl = useTemplateRef<HTMLFormElement>('form'),
   triggerEl = useTemplateRef<HTMLButtonElement>('trigger'),

   focusEntered = () => editing.value
      ? formEl.value?.querySelector('input')?.focus()
      : triggerEl.value?.focus(),

   edit = () => (to.value = setName, error.value = '', editing.value = true),
   cancel = () => editing.value = false,

   run = async () => {
      if (!free.value) return
      busy.value = true
      error.value = ''
      try {
         const { setName: renamed } = await adminFetch<{ setName: string }>(
            `/api/admin/sets/${setName}/rename`, { method: 'POST', body: { to: to.value.trim().toLowerCase() } })
         toast(t('rename.renamed', { name: renamed }), 'success')
         await navigateTo(`/admin/${renamed}`)
      } catch (e) {
         error.value = (e as Error).message
      } finally {
         busy.value = false
      }
   }
</script>
