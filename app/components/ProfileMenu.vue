<template>
   <div ref="root" class="relative">
      <button
         ref="trigger"
         class="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full ring-1 ring-slate-200 transition-all duration-200 hover:ring-2 hover:ring-indigo-400/60 dark:ring-white/10"
         :aria-expanded="open" :aria-controls="panelId" :title="t('profile.title')" :aria-label="t('profile.aria', { name: me?.name ?? t('profile.you') })"
         @click="open = !open">
         <img v-if="photoOk" :src="photoSrc" alt="" class="h-full w-full object-cover" @error="photoOk = false">
         <span v-else class="flex h-full w-full items-center justify-center bg-gradient-to-br from-indigo-500 to-violet-500 text-xs font-semibold text-white">
            {{ initials }}
         </span>
      </button>
      <Transition
         enter-active-class="transition duration-150 ease-out" enter-from-class="scale-95 opacity-0"
         leave-active-class="transition duration-100 ease-in" leave-to-class="scale-95 opacity-0">
         <div
            v-if="open" :id="panelId" ref="panel"
            class="absolute right-0 z-50 mt-2 w-72 origin-top-right rounded-2xl border border-slate-200 bg-white/90 p-2 shadow-2xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/90">
            <div class="flex items-center gap-3 rounded-xl px-3 py-3">
               <span class="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full ring-1 ring-slate-200 dark:ring-white/10">
                  <img v-if="photoOk" :src="photoSrc" alt="" class="h-full w-full object-cover" @error="photoOk = false">
                  <span v-else class="flex h-full w-full items-center justify-center bg-gradient-to-br from-indigo-500 to-violet-500 text-sm font-semibold text-white">
                     {{ initials }}
                  </span>
               </span>
               <span class="min-w-0">
                  <span class="block truncate text-sm font-medium text-slate-900 dark:text-white">{{ me?.name ?? '…' }}</span>
                  <span class="block truncate text-xs text-slate-500 dark:text-slate-400">{{ me?.email ?? me?.id ?? '' }}</span>
               </span>
            </div>
            <div class="px-3 pb-2"><ThemeSlider /></div>
            <div class="my-1 border-t border-slate-200 dark:border-white/10" />
            <NuxtLink
               to="/admin/tokens"
               class="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-slate-700 transition-colors duration-200 hover:bg-slate-500/10 dark:text-slate-200"
               @click="open = false">
               <Icon name="lucide:key-round" aria-hidden="true" /> {{ t('tokens.menu') }}
            </NuxtLink>
            <button
               class="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-rose-600 transition-colors duration-200 hover:bg-rose-500/10 dark:text-rose-400"
               @click="signOut">
               <Icon name="lucide:log-out" aria-hidden="true" /> {{ t('profile.signOut') }}
            </button>
         </div>
      </Transition>
   </div>
</template>

<script setup lang="ts">
const
   photoSrc = '/api/admin/photo',
   open = ref(false),
   photoOk = ref(false),
   root = ref<HTMLElement>(),
   trigger = ref<HTMLButtonElement>(),
   panel = ref<HTMLElement>(),
   panelId = useId(),
   me = ref<MeResponse>(),
   { t } = useMsg(),
   initials = computed(() => {
      const
         raw = me.value?.name ?? '?',
         words = (raw.includes(',') ? raw.split(',').reverse().join(' ') : raw).trim().split(/\s+/)
      return `${words[0]?.[0] ?? ''}${words.length > 1 ? words.at(-1)![0] : ''}`.toUpperCase()
   }),

   signOut = async () => {
      await $fetch('/api/_auth/session', { method: 'DELETE', headers: { 'content-type': 'application/json' } })
      location.assign('/signed-out')
   },

   onDocClick = (e: MouseEvent) => {
      root.value && !root.value.contains(e.target as Node) && (open.value = false)
   },

   onKey = (e: KeyboardEvent) => {
      e.key === 'Escape' && open.value && (open.value = false, trigger.value?.focus())
   }

watch(open, isOpen => isOpen && nextTick(() =>
   panel.value?.querySelector<HTMLElement>('a[href], button, input:checked, [tabindex]:not([tabindex="-1"])')?.focus()))

onMounted(async () => {
   document.addEventListener('click', onDocClick)
   document.addEventListener('keydown', onKey)
   me.value = await adminFetch<MeResponse>('/api/admin/me').catch(() => undefined)
   photoOk.value = await fetch(photoSrc).then(r => r.status === 200).catch(() => false)
})
onBeforeUnmount(() => {
   document.removeEventListener('click', onDocClick)
   document.removeEventListener('keydown', onKey)
})
</script>
