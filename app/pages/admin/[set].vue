<template>
   <section>
      <div class="mb-3 flex items-center gap-3 text-sm">
         <button
            class="inline-flex items-center gap-1 text-slate-500 transition-colors duration-200 hover:text-indigo-600
               dark:text-slate-400 dark:hover:text-indigo-400"
            title="Back to all sets" @click="exists ? navigateTo('/admin') : confirming = true">
            <Icon name="lucide:arrow-left" /> Back
         </button>
         <Transition name="fade">
         <span v-if="confirming" role="alert" class="flex items-center gap-2 text-amber-600 dark:text-amber-400">
            Nothing has been saved. Leave anyway?
            <button class="rounded-lg bg-rose-600 px-2 py-0.5 text-xs text-white hover:bg-rose-500" title="Discard and go back" @click="navigateTo('/admin')">Leave</button>
            <button class="rounded-lg border border-slate-300 px-2 py-0.5 text-xs dark:border-white/10" title="Keep editing" @click="confirming = false">Stay</button>
         </span>
         </Transition>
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
      <Transition name="fade">
      <p v-if="error" role="alert" class="mt-4 text-sm text-rose-600 dark:text-rose-400">{{ error }}</p>
      </Transition>

      <DeleteSet v-if="collision" :set-name="setName" collision class="mt-6" />
      <GenerateKey v-else :set-name="setName" :description="exists ? undefined : description" class="mt-6" @done="refresh(true)" />
      <Transition name="fade">
      <ChangeLens v-if="lens" :before="lens.before" :after="lens.after" class="mt-6" />
      </Transition>

      <div class="mt-10 flex items-baseline justify-between">
         <h2 id="keys-heading" class="text-lg font-semibold tracking-tight">Keys</h2>
         <Transition name="fade">
         <button
            v-if="inactiveCount" :aria-pressed="showInactive"
            class="inline-flex items-center gap-1 text-xs text-slate-500 transition-colors duration-200 hover:text-indigo-600
               dark:text-slate-400 dark:hover:text-indigo-400"
            :title="showInactive ? 'Hide retired and revoked keys' : 'Show retired and revoked keys'"
            @click="showInactive = !showInactive">
            <Icon :name="showInactive ? 'lucide:eye-off' : 'lucide:eye'" />
            {{ showInactive ? 'Hide' : 'Show' }} {{ inactiveCount }} inactive
         </button>
         </Transition>
      </div>
      <TransitionGroup name="list" tag="ul" class="relative mt-3 space-y-4" aria-labelledby="keys-heading">
         <li
            v-for="k in visibleKeys" :key="k.jwk.kid"
            class="relative rounded-2xl border border-slate-200 bg-white/70 p-4 backdrop-blur has-[[role=dialog]]:z-20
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
                     {{ k.jwk.alg }} · created {{ shortDate(k.createdAt) }} · owner
                     <a
                        v-if="k.owner.includes('@')"
                        class="underline decoration-dotted underline-offset-2 hover:text-indigo-600 dark:hover:text-indigo-400"
                        :href="`mailto:${k.owner}?subject=Private key request: ${setName} / ${k.jwk.kid}`"
                        :title="`Email ${k.owner} to request the private key`">{{ k.ownerName ?? k.owner }}</a>
                     <template v-else>{{ k.ownerName ?? k.owner }}</template>
                     <template v-if="k.retireAt"> · {{ k.lifecycle === 'retired' ? 'left' : 'leaves' }} JWKS {{ shortDate(k.retireAt) }}</template>
                     <template v-if="k.revokedAt"> · revoked {{ shortDate(k.revokedAt) }}</template>
                  </p>
                  <p v-if="k.revokeReason ?? k.retireReason" class="mt-1 text-xs italic text-slate-500 dark:text-slate-400">
                     “{{ k.revokeReason ?? k.retireReason }}”
                  </p>
               </div>
               <div v-if="live(k)" class="flex shrink-0 gap-2">
                  <RetireDialog :set-name="setName" :kid="k.jwk.kid" :retire-at="k.retireAt" @done="refresh(true)" />
                  <RevokeButton :set-name="setName" :kid="k.jwk.kid" @done="refresh(true)" />
               </div>
            </div>
         </li>
         <li v-if="!visibleKeys.length" key="empty" class="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
            {{ detail?.keys.length ? 'No active keys; all are retired or revoked.' : 'No keys in this set yet.' }}
         </li>
      </TransitionGroup>

      <DeleteSet v-if="exists && detail" :set-name="setName" class="mt-10" />
   </section>
</template>

<script setup lang="ts">
const
   setName = String(useRouter().currentRoute.value.params.set),
   { detail, exists, collision, error, lens, refresh } = useSetDetail(setName),
   description = ref(''),
   confirming = ref(false),
   showInactive = ref(false),
   retireTimer = ref<ReturnType<typeof setTimeout>>(),
   live = (k: KeyView) => k.lifecycle === 'active' || k.lifecycle === 'retiring',
   visibleKeys = computed(() => (detail.value?.keys ?? []).filter(k => showInactive.value || live(k))),
   inactiveCount = computed(() => (detail.value?.keys ?? []).filter(k => !live(k)).length),
   shortDate = (iso: string) => new Date(iso).toLocaleString(),
   pill = {
      active: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 ring-emerald-500/30',
      retiring: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 ring-amber-500/30',
      retired: 'bg-slate-500/10 text-slate-500 dark:text-slate-400 ring-slate-500/30',
      revoked: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 ring-rose-500/30'
   } as Record<string, string>

watch(() => !!detail.value && exists.value, loaded => loaded && (description.value = detail.value!.description), { flush: 'sync' })
watch(detail, d => {
   clearTimeout(retireTimer.value)
   const next = Math.min(...(d?.keys ?? []).map(k => k.retireAt ? new Date(k.retireAt).getTime() : Infinity))
   next > Date.now() && Number.isFinite(next) &&
      (retireTimer.value = setTimeout(() => refresh(true), Math.min(next - Date.now() + 1000, 2 ** 31 - 1)))
})
onMounted(() => refresh())
onUnmounted(() => clearTimeout(retireTimer.value))
</script>
