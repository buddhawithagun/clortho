<template>
   <li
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
               <span
                  v-if="k.imported" class="rounded-full bg-sky-500/10 px-2 py-0.5 text-xs text-sky-600 ring-1 ring-sky-500/30 dark:text-sky-400"
                  :title="`Imported public key${k.imported.source ? ` from ${k.imported.source}` : ''} on ${shortDate(k.imported.at)}`">
                  imported
               </span>
            </div>
            <p class="mt-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">
               <span
                  :class="{ 'text-amber-600 dark:text-amber-400': oddAlg }"
                  :title="oddAlg ? 'Missing or unrecognized algorithm' : undefined">{{ k.jwk.alg ?? 'no alg' }}</span> · created {{ shortDate(k.createdAt) }} · owner
               <a
                  v-if="!k.imported && k.owner.includes('@')"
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
         <div v-if="live && canManage" class="flex shrink-0 gap-2">
            <RetireDialog :set-name="setName" :kid="k.jwk.kid" :retire-at="k.retireAt" @done="$emit('done')" />
            <RevokeButton :set-name="setName" :kid="k.jwk.kid" @done="$emit('done')" />
         </div>
      </div>
   </li>
</template>

<script setup lang="ts">
const
   { k, setName, canManage } = defineProps<{ k: KeyView, setName: string, canManage: boolean }>(),
   live = computed(() => k.lifecycle === 'active' || k.lifecycle === 'retiring'),
   oddAlg = computed(() => !/^(RS|PS|ES)(256|384|512)$|^(EdDSA|Ed25519)$/.test(k.jwk.alg ?? '')),
   shortDate = (iso: string) => new Date(iso).toLocaleString(),
   pill = {
      active: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 ring-emerald-500/30',
      retiring: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 ring-amber-500/30',
      retired: 'bg-slate-500/10 text-slate-500 dark:text-slate-400 ring-slate-500/30',
      revoked: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 ring-rose-500/30'
   } as Record<string, string>

defineEmits<{ done: [] }>()
</script>
