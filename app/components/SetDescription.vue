<template>
   <div>
      <textarea
         v-if="editable" ref="field" v-model="model" rows="2" maxlength="280" :placeholder="t('description.placeholder')"
         :aria-label="t('description.aria')" :aria-describedby="exists ? statusId : undefined"
         class="block w-full resize-y rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none
            focus:ring-2 focus:ring-indigo-500/50 dark:border-white/10 dark:bg-slate-900" />
      <p v-else-if="model.trim()" class="text-sm text-slate-600 dark:text-slate-300">{{ model }}</p>
      <p v-if="editable && exists" :id="statusId" aria-live="polite" class="mt-1 min-h-4 text-xs" :class="error ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400'">
         {{ error || (busy || dirty ? t('description.saving') : '') }}
      </p>
   </div>
</template>

<script setup lang="ts">
const
   { setName, exists, editable } = defineProps<{ setName: string, exists: boolean, editable: boolean }>(),
   field = useTemplateRef<HTMLTextAreaElement>('field'),
   statusId = useId(),
   model = defineModel<string>({ required: true }),
   saved = ref(model.value),
   busy = ref(false),
   { toast } = useToast(),
   { t } = useMsg(),
   error = ref(''),
   dirty = computed(() => model.value.trim() !== saved.value.trim()),

   save = async () => {
      clearTimeout(timer)
      if (busy.value || !dirty.value) return
      const value = model.value
      busy.value = true
      error.value = ''
      try {
         await adminFetch(`/api/admin/sets/${setName}/description`, { method: 'PUT', body: { description: value } })
         saved.value = value
         toast(t('description.saved'), 'success')
      } catch (e) {
         error.value = (e as Error).message
      } finally {
         busy.value = false
      }
      dirty.value && save()
   }

let timer: ReturnType<typeof setTimeout> | undefined

watch(model, () => {
   if (!exists || !editable) return
   clearTimeout(timer)
   timer = setTimeout(save, 600)
})
onMounted(() => exists || field.value?.focus())
onBeforeUnmount(() => exists && editable && save())
</script>
