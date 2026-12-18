<template>
   <div class="rounded-2xl border border-slate-200 bg-white/70 p-4 backdrop-blur dark:border-white/10 dark:bg-slate-900/60">
      <div class="space-y-2">
         <CopyUrl :label="t('jwks.jwksLabel')" :url="`${issuer}/.well-known/jwks.json`" />
         <CopyUrl :label="t('jwks.discoveryLabel')" :url="`${issuer}/.well-known/openid-configuration`" />
      </div>
      <details class="group mt-3" @toggle="onToggle">
         <summary class="cursor-pointer select-none text-sm text-slate-600 marker:text-slate-400 dark:text-slate-300">
            {{ t('jwks.published') }}
            <span v-if="count !== undefined" class="text-slate-400">{{ t(count === 1 ? 'jwks.countOne' : 'jwks.countMany', { count }) }}</span>
         </summary>
         <p v-if="error" role="alert" class="mt-2 text-sm text-rose-600 dark:text-rose-400">{{ error }}</p>
         <JsonBlock v-else-if="json" :code="json" class="mt-2 max-h-96 overflow-y-auto" />
         <p v-else role="status" class="mt-2 text-sm text-slate-500 dark:text-slate-400">{{ t('common.loading') }}</p>
      </details>
   </div>
</template>

<script setup lang="ts">
const
   { setName, version } = defineProps<{ setName: string, version?: unknown }>(),
   { t } = useMsg(),
   path = `/${setName}/.well-known/jwks.json`,
   issuer = `${useRequestURL().origin}/${setName}`,
   json = ref(''),
   count = ref<number>(),
   error = ref(''),
   open = ref(false),

   load = async () => {
      error.value = ''
      try {
         const res = await fetch(path, { credentials: 'omit', cache: 'no-store' })
         if (!res.ok) throw new Error(t('jwks.endpointStatus', { status: res.status }))
         const body = await res.json() as { keys: unknown[] }
         count.value = body.keys.length
         json.value = JSON.stringify(body, null, 2)
      } catch (e) {
         error.value = (e as Error).message
      }
   },

   onToggle = (e: Event) => (open.value = (e.target as HTMLDetailsElement).open) && load()

watch(() => version, () => open.value && load())
</script>
