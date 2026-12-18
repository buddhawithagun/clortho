<template>
   <div ref="root" class="space-y-2">
      <div v-for="(a, i) in items" :key="i" class="flex items-center gap-2 text-xs">
         <span class="rounded-full bg-slate-500/10 px-2 py-0.5 ring-1 ring-slate-500/30">{{ label(a) }}</span>
         <button
            class="rounded-lg border border-rose-300 px-2 py-0.5 text-rose-600 transition-all duration-200 hover:bg-rose-50 dark:border-rose-400/30 dark:text-rose-400 dark:hover:bg-rose-400/10"
            :title="t('members.removeTitle', { name: label(a) })" @click="emit('remove', i)">{{ t('common.remove') }}</button>
      </div>
   </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{ remove: [index: number] }>()

const
   { items, label } = defineProps<{ items: SetMemberRef[], label: (m: SetMemberRef) => string }>(),
   { t } = useMsg(),
   root = ref<HTMLElement | null>(null),
   focus = (i: number) => {
      const button = root.value?.querySelectorAll('button')[i]
      return button ? (button.focus(), true) : false
   }

defineExpose({ focus })
</script>
