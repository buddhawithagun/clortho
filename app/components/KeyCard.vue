<template>
   <li
      class="relative rounded-2xl border border-slate-200 bg-white/70 p-4 backdrop-blur has-[[role=dialog]]:z-20
         dark:border-white/10 dark:bg-slate-900/60">
      <div class="flex items-start gap-3">
         <KeyIdenticon :kid="k.jwk.kid" />
         <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2">
               <p class="truncate font-mono text-sm" :title="k.jwk.kid">{{ k.jwk.kid }}</p>
               <span class="rounded-full px-2 py-0.5 text-xs ring-1" :class="pill[k.lifecycle]" :title="t(k.served ? 'keys.served' : 'keys.notServed')">
                  {{ t(stage[k.lifecycle]) }}
               </span>
               <span
                  v-if="k.imported" class="rounded-full bg-sky-500/10 px-2 py-0.5 text-xs text-sky-600 ring-1 ring-sky-500/30 dark:text-sky-400"
                  :title="k.imported.source
                     ? t('keys.importedFromTitle', { source: k.imported.source, at: shortDate(k.imported.at) })
                     : t('keys.importedTitle', { at: shortDate(k.imported.at) })">
                  {{ t('keys.importedBadge') }}
               </span>
            </div>
            <p class="mt-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">
               <span
                  :class="{ 'text-amber-600 dark:text-amber-400': oddAlg }"
                  :title="oddAlg ? t('keys.oddAlg') : undefined">{{ k.jwk.alg ?? t('keys.noAlg') }}</span>{{ t('keys.created', { at: shortDate(k.createdAt) }) }}
               <a
                  v-if="!k.imported && k.owner.includes('@')"
                  class="underline decoration-dotted underline-offset-2 hover:text-indigo-600 dark:hover:text-indigo-400"
                  :href="`mailto:${k.owner}?subject=${t('keys.requestSubject', { set: setName, kid: k.jwk.kid })}`"
                  :title="t('keys.requestTitle', { owner: k.owner })">{{ k.ownerName ?? k.owner }}</a>
               <template v-else>{{ k.ownerName ?? k.owner }}</template>
               <template v-if="k.retireAt">{{ t(k.lifecycle === 'retired' ? 'keys.leftAt' : 'keys.leavesAt', { at: shortDate(k.retireAt) }) }}</template>
               <template v-if="k.revokedAt">{{ t('keys.revokedAt', { at: shortDate(k.revokedAt) }) }}</template>
            </p>
            <p v-if="k.revokeReason ?? k.retireReason" class="mt-1 text-xs italic text-slate-500 dark:text-slate-400">
               {{ t('keys.quoted', { reason: k.revokeReason ?? k.retireReason ?? '' }) }}
            </p>
         </div>
         <div v-if="live && canManage" class="flex shrink-0 gap-2">
            <RetireDialog :set-name="setName" :kid="k.jwk.kid" :retire-at="k.retireAt" @done="$emit('done')" />
            <RevokeButton :set-name="setName" :kid="k.jwk.kid" @done="$emit('done')" />
         </div>
      </div>
   </li>
</template>

<script setup lang="ts">
import { KNOWN_ALGS } from '#shared/algorithms'

const
   { k, setName, canManage } = defineProps<{ k: KeyView, setName: string, canManage: boolean }>(),
   { t } = useMsg(),
   stage: Record<KeyLifecycle, MessageKey> = {
      active: 'keys.lifecycleActive',
      retiring: 'keys.lifecycleRetiring',
      retired: 'keys.lifecycleRetired',
      revoked: 'keys.lifecycleRevoked'
   },
   live = computed(() => k.lifecycle === 'active' || k.lifecycle === 'retiring'),
   oddAlg = computed(() => !KNOWN_ALGS.includes(k.jwk.alg ?? '')),
   shortDate = (iso: string) => new Date(iso).toLocaleString(),
   pill = {
      active: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 ring-emerald-500/30',
      retiring: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 ring-amber-500/30',
      retired: 'bg-slate-500/10 text-slate-500 dark:text-slate-400 ring-slate-500/30',
      revoked: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 ring-rose-500/30'
   } as Record<string, string>

defineEmits<{ done: [] }>()
</script>
