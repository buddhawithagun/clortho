<template>
   <div>
      <div class="relative">
         <input
            ref="field" v-model="model" autocomplete="off" spellcheck="false" :placeholder="placeholder"
            :aria-label="label" :aria-invalid="state === 'unavailable' || undefined" :aria-describedby="statusId" required
            class="block w-full rounded-xl border bg-white pl-3 pr-9 font-mono focus:outline-none focus:ring-2 dark:bg-slate-900"
            :class="[ring[state], large ? 'py-1 text-3xl font-semibold tracking-tight' : 'py-2 text-sm']">
         <span class="pointer-events-none absolute inset-y-0 right-3 flex items-center" aria-hidden="true">
            <span
               v-if="state === 'checking'"
               class="size-4 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-500 dark:border-white/20" />
            <span v-else-if="state === 'available'" class="text-emerald-500">✓</span>
            <span v-else-if="state === 'unavailable' || state === 'error'" class="text-rose-500">✕</span>
         </span>
      </div>
      <p :id="statusId" aria-live="polite" class="mt-1 mb-2 min-h-4 text-xs" :class="tone[state]">
         <span v-if="hint && state === 'idle'" class="text-amber-600 dark:text-amber-400">{{ hint }}</span>
         <template v-else>{{ state === 'available' ? t('name.available', { name: target }) : reason }}</template>
      </p>
   </div> 
</template>

<script setup lang="ts">
const model = defineModel<string>({ required: true })
const available = defineModel<boolean>('available', { default: false })

const
   { current, placeholder: placeholderProp, large, label: labelProp, hint } =
      defineProps<{ current?: string, placeholder?: string, large?: boolean, label?: string, hint?: string }>(),
   { t } = useMsg(),
   placeholder = computed(() => placeholderProp ?? t('name.placeholder')),
   label = computed(() => labelProp ?? t('name.label')),
   statusId = useId(),
   { state, reason, target, available: ok } = useNameCheck(model, current),
   field = useTemplateRef<HTMLInputElement>('field'),
   ring = {
      idle: 'border-slate-300 focus:ring-indigo-500/50 dark:border-white/10',
      checking: 'border-slate-300 focus:ring-indigo-500/50 dark:border-white/10',
      available: 'border-emerald-500/60 focus:ring-emerald-500/40',
      unavailable: 'border-rose-500/60 focus:ring-rose-500/40',
      error: 'border-amber-500/60 focus:ring-amber-500/40'
   },
   tone = {
      idle: '',
      checking: 'text-slate-500 dark:text-slate-400',
      available: 'text-emerald-600 dark:text-emerald-400',
      unavailable: 'text-rose-600 dark:text-rose-400',
      error: 'text-amber-600 dark:text-amber-400'
   }

watch(ok, v => available.value = v, { immediate: true })
onMounted(() => large && (field.value?.focus(), field.value?.select()))
</script>
