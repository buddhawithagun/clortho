<template>
   <Transition name="fade" appear>
      <p v-if="shown" class="mt-2 font-mono text-xs text-slate-500 dark:text-slate-400">
         JWKS:
         <template v-if="added.length || removed.length">
            <span v-if="added.length" class="text-emerald-600 dark:text-emerald-400">+ {{ added.join(', ') }}</span>
            <template v-if="added.length && removed.length"> · </template>
            <span v-if="removed.length" class="text-rose-600 dark:text-rose-400">− {{ removed.join(', ') }}</span>
         </template>
         <template v-else>unchanged</template>
      </p>
   </Transition>
</template>

<script setup lang="ts">
const
   { before, after } = defineProps<{ before: PublicJwk[], after: PublicJwk[] }>(),
   shown = ref(false),
   timer = ref<ReturnType<typeof setTimeout>>(),
   beforeIds = computed(() => new Set(before.map(k => k.kid))),
   afterIds = computed(() => new Set(after.map(k => k.kid))),
   added = computed(() => [...afterIds.value].filter(k => !beforeIds.value.has(k))),
   removed = computed(() => [...beforeIds.value].filter(k => !afterIds.value.has(k)))

watch(() => [before, after], () => (
   clearTimeout(timer.value),
   shown.value = true,
   timer.value = setTimeout(() => shown.value = false, 5000)
), { immediate: true })
onBeforeUnmount(() => clearTimeout(timer.value))
</script>
