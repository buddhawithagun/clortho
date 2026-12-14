<template>
   <section>
      <div class="mb-3 flex items-center gap-3 text-sm">
         <button
            class="inline-flex items-center gap-1 text-slate-500 transition-colors duration-200 hover:text-indigo-600
               dark:text-slate-400 dark:hover:text-indigo-400"
            title="Back to all sets" @click="exists ? navigateTo('/admin') : confirming = true">
            <Icon name="lucide:arrow-left" /> Back
         </button>
         <span v-if="confirming" role="alert" class="flex items-center gap-2 text-amber-600 dark:text-amber-400">
            Nothing has been saved. Leave anyway?
            <button class="rounded-lg bg-rose-600 px-2 py-0.5 text-xs text-white hover:bg-rose-500" title="Discard and go back" @click="navigateTo('/admin')">Leave</button>
            <button class="rounded-lg border border-slate-300 px-2 py-0.5 text-xs dark:border-white/10" title="Keep editing" @click="confirming = false">Stay</button>
         </span>
      </div>
      <div class="flex items-start justify-between gap-4">
         <SetTitle :set-name="setName" :renamable="collision || (exists && !!detail)" />
         <VisibilityCheck :set-name="setName" />
      </div>
      <SetDescription
         v-if="detail" :key="String(exists)" v-model="description" :set-name="setName" :exists="exists" class="mt-3" />
      <p v-if="!exists" class="mt-2 text-xs text-slate-500 dark:text-slate-400">
         New set: nothing is saved until the first key is generated.
      </p>
      <PublicJwks v-if="exists && !collision" :set-name="setName" :version="detail" class="mt-4" />
      <p v-if="error" role="alert" class="mt-4 text-sm text-rose-600 dark:text-rose-400">{{ error }}</p>

      <DeleteSet v-if="collision" :set-name="setName" collision class="mt-6" />
      <GenerateKey v-else :set-name="setName" :description="exists ? undefined : description" class="mt-6" @done="refresh(true)" />
      <ChangeLens v-if="lens" :before="lens.before" :after="lens.after" class="mt-6" />

      <h2 id="keys-heading" class="mt-10 text-lg font-semibold tracking-tight">Keys</h2>
      <ul class="mt-3 space-y-4" aria-labelledby="keys-heading">
         <li
            v-for="k in detail?.keys ?? []" :key="k.jwk.kid"
            class="rounded-2xl border border-slate-200 bg-white/70 p-4 backdrop-blur
               dark:border-white/10 dark:bg-slate-900/60">
            <div class="flex items-start gap-3">
               <KeyIdenticon :kid="k.jwk.kid" />
               <div class="min-w-0 flex-1">
                  <div class="flex items-center gap-2">
                     <p class="truncate font-mono text-sm" :title="k.jwk.kid">{{ k.jwk.kid }}</p>
                     <span class="rounded-full px-2 py-0.5 text-xs ring-1" :class="pill[k.lifecycle]" :title="k.served ? 'Published in the JWKS' : 'Not published in the JWKS'">
                        {{ k.lifecycle }}
                     </span>
                  </div>
                  <p class="mt-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                     {{ k.jwk.alg }} · created {{ shortDate(k.createdAt) }} · owner {{ k.owner }}
                     <template v-if="k.retireAt"> · leaves JWKS {{ shortDate(k.retireAt) }}</template>
                  </p>
               </div>
               <div v-if="!k.revokedAt" class="flex shrink-0 gap-2">
                  <RetireDialog :set-name="setName" :kid="k.jwk.kid" :retire-at="k.retireAt" @done="refresh(true)" />
                  <RevokeButton :set-name="setName" :kid="k.jwk.kid" @done="refresh(true)" />
               </div>
            </div>
         </li>
         <li v-if="!detail?.keys.length" class="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
            No keys in this set yet.
         </li>
      </ul>

      <DeleteSet v-if="exists && detail" :set-name="setName" class="mt-10" />
   </section>
</template>

<script setup lang="ts">
const
   setName = String(useRouter().currentRoute.value.params.set),
   { detail, exists, collision, error, lens, refresh } = useSetDetail(setName),
   description = ref(''),
   confirming = ref(false),
   shortDate = (iso: string) => new Date(iso).toLocaleString(),
   pill = {
      active: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 ring-emerald-500/30',
      retiring: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 ring-amber-500/30',
      revoked: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 ring-rose-500/30'
   } as Record<string, string>

watch(() => !!detail.value && exists.value, loaded => loaded && (description.value = detail.value!.description), { flush: 'sync' })
onMounted(() => refresh())
</script>
