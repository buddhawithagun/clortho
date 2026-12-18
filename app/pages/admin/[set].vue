<template>
   <section>
      <div class="mb-3 flex items-center gap-3 text-sm" @keydown.esc="confirming && stay()">
         <button
            ref="back"
            class="inline-flex items-center gap-1 text-slate-500 transition-colors duration-200 hover:text-indigo-600
               dark:text-slate-400 dark:hover:text-indigo-400"
            :title="t('setPage.backTitle')" @click="exists ? navigateTo('/admin') : confirming = true">
            <Icon name="lucide:arrow-left" aria-hidden="true" /> {{ t('setPage.back') }}
         </button>
         <Transition name="fade">
         <span v-if="confirming" role="alert" class="flex items-center gap-2 text-amber-600 dark:text-amber-400">
            {{ t('setPage.unsaved') }}
            <button class="rounded-lg bg-rose-700 px-2 py-0.5 text-xs text-white hover:bg-rose-800" :title="t('setPage.leaveTitle')" @click="navigateTo('/admin')">{{ t('setPage.leave') }}</button>
            <button class="rounded-lg border border-slate-300 px-2 py-0.5 text-xs dark:border-white/10" :title="t('setPage.stayTitle')" @click="stay">{{ t('setPage.stay') }}</button>
         </span>
         </Transition>
      </div>
      <SetTitle :set-name="setName" :renamable="collision || (exists && canManage)" />
      <SetDescription
         v-if="detail" :key="String(exists)" v-model="description" :set-name="setName" :exists="exists"
         :editable="!exists || canManage" class="mt-3" />
      <SetMembers
         v-if="exists && detail" :set-name="setName" :owner="detail.owner" :admins="detail.admins"
         :can-manage="detail.canManage" :keys="detail.keys" @saved="refresh()" />
      <p v-if="!exists" class="mt-2 text-xs text-slate-500 dark:text-slate-400">
         {{ t('setPage.newHint') }}
      </p>
      <PublicJwks v-if="exists && !collision" :set-name="setName" :version="detail" class="mt-5" />
      <Transition name="fade">
      <p v-if="error" role="alert" class="mt-4 text-sm text-rose-600 dark:text-rose-400">{{ error }}</p>
      </Transition>

      <div class="mt-10 flex items-baseline justify-between">
         <h2 id="keys-heading" tabindex="-1" class="text-lg font-semibold tracking-tight">{{ t('setPage.keysHeading') }}</h2>
         <Transition name="fade">
         <button
            v-if="inactiveCount" :aria-pressed="showInactive"
            class="inline-flex items-center gap-1 text-xs text-slate-500 transition-colors duration-200 hover:text-indigo-600
               dark:text-slate-400 dark:hover:text-indigo-400"
            :title="t(showInactive ? 'setPage.hideInactiveTitle' : 'setPage.showInactiveTitle')"
            @click="showInactive = !showInactive">
            <Icon :name="showInactive ? 'lucide:eye-off' : 'lucide:eye'" aria-hidden="true" />
            {{ t(showInactive ? 'setPage.hideInactive' : 'setPage.showInactive', { count: inactiveCount }) }}
         </button>
         </Transition>
      </div>
      <TransitionGroup name="list" tag="ul" class="relative mt-3 space-y-4" aria-labelledby="keys-heading">
         <KeyCard
            v-for="k in visibleKeys" :key="k.jwk.kid" :k="k" :set-name="setName" :can-manage="canManage"
            @done="keyDone(k.jwk.kid)" />
         <li v-if="!visibleKeys.length" key="empty" class="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
            {{ t(detail?.keys.length ? 'setPage.noActive' : 'setPage.noKeys') }}
         </li>
      </TransitionGroup>

      <DeleteSet v-if="collision" :set-name="setName" collision class="mt-10" />
      <GenerateKey
         v-else-if="!exists || canManage" :set-name="setName" :description="exists ? undefined : description"
         class="mt-10" @done="refresh()" />
      <ImportKeys v-if="!collision && (!exists || canManage)" :set-name="setName" class="mt-4" @done="refresh()" />

      <ApiTokens v-if="exists && !collision && canManage" :endpoint="`/api/admin/sets/${setName}/tokens`" class="mt-10" />
      <ActivityLog v-if="exists && !collision && canManage" :set-name="setName" class="mt-10" />

      <DeleteSet v-if="exists && canManage" :set-name="setName" class="mt-10" />
   </section>
</template>

<script setup lang="ts">
const
   setName = String(useRouter().currentRoute.value.params.set),
   { detail, exists, collision, error, refresh } = useSetDetail(setName),
   description = ref(''),
   confirming = ref(false),
   showInactive = ref(false),
   retireTimer = ref<ReturnType<typeof setTimeout>>(),
   back = useTemplateRef<HTMLButtonElement>('back'),
   { t } = useMsg(),
   { toast } = useToast(),
   stay = () => (confirming.value = false, back.value?.focus()),
   live = (k: KeyView) => k.lifecycle === 'active' || k.lifecycle === 'retiring',
   canManage = computed(() => detail.value?.canManage ?? false),
   visibleKeys = computed(() => (detail.value?.keys ?? []).filter(k => showInactive.value || live(k))),
   inactiveCount = computed(() => (detail.value?.keys ?? []).filter(k => !live(k)).length),
   keyDone = async (kid: string) => {
      await refresh()
      visibleKeys.value.some(k => k.jwk.kid === kid) ||
         (await nextTick(), document.getElementById('keys-heading')?.focus())
   }

watch(() => !!detail.value && exists.value, loaded => loaded && (description.value = detail.value!.description), { flush: 'sync' })
watch(detail, d => {
   clearTimeout(retireTimer.value)
   const next = Math.min(...(d?.keys ?? []).map(k => k.retireAt ? new Date(k.retireAt).getTime() : Infinity))
   next > Date.now() && Number.isFinite(next) &&
      (retireTimer.value = setTimeout(async () => (await refresh(), Date.now() >= next && toast(t('keys.retiredNow'), 'info')), Math.min(next - Date.now() + 1000, 2 ** 31 - 1)))
})
onMounted(() => refresh())
onUnmounted(() => clearTimeout(retireTimer.value))
</script>
