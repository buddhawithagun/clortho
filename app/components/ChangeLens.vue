<template>
   <div class="rounded-2xl bg-white/70 dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 p-4">
      <h2 class="text-lg tracking-tight font-semibold">JWKS change</h2>
      <p v-if="!added.length && !removed.length" class="mt-2 text-sm text-slate-500 dark:text-slate-400">
         Public JWKS unchanged by the last action.
      </p>
      <template v-else>
         <p v-for="kid in added" :key="`a-${kid}`" class="mt-2 font-mono text-sm text-emerald-600 dark:text-emerald-400">
            + {{ kid }}
         </p>
         <p v-for="kid in removed" :key="`r-${kid}`" class="mt-2 font-mono text-sm text-rose-600 dark:text-rose-400">
            − {{ kid }}
         </p>
      </template>
   </div>
</template>

<script setup lang="ts">
const
   { before, after } = defineProps<{ before: PublicJwk[], after: PublicJwk[] }>(),
   beforeIds = computed(() => new Set(before.map(k => k.kid))),
   afterIds = computed(() => new Set(after.map(k => k.kid))),
   added = computed(() => [...afterIds.value].filter(k => !beforeIds.value.has(k))),
   removed = computed(() => [...beforeIds.value].filter(k => !afterIds.value.has(k)))
</script>
