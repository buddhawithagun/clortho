<template>
   <NuxtLink
      :to="`/admin/${set.setName}`" :title="t('setList.openTitle', { name: set.setName })"
      class="block rounded-2xl border border-slate-200 bg-white/70 p-4 backdrop-blur transition-all duration-200
         hover:-translate-y-0.5 hover:ring-1 hover:ring-indigo-500/40 dark:border-white/10 dark:bg-slate-900/60">
      <div class="flex items-center gap-2">
         <p class="truncate font-semibold tracking-tight">{{ set.setName }}</p>
         <span
            v-if="set.collision"
            class="rounded-full bg-rose-500/10 px-2 py-0.5 text-xs text-rose-600 ring-1 ring-rose-500/30 dark:text-rose-400">
            {{ t('setList.collision') }}
         </span>
      </div>
      <p v-if="set.description" class="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">{{ set.description }}</p>
      <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
         {{ t(set.keyCount === 1 ? 'setList.keyCountOne' : 'setList.keyCountMany', { count: set.keyCount }) }}
      </p>
   </NuxtLink>
</template>

<script setup lang="ts">
const
   { set } = defineProps<{ set: SetSummary }>(),
   { t } = useMsg()
</script>
