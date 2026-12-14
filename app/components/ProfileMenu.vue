<template>
   <div ref="root" class="relative">
      <button
         class="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full ring-1 ring-slate-200 transition-all duration-200 hover:ring-2 hover:ring-indigo-400/60 dark:ring-white/10"
         aria-haspopup="menu" :aria-expanded="open" title="Account" :aria-label="`Account menu for ${me?.name ?? 'you'}`"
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
            v-if="open" role="menu" aria-label="Account" @keydown.esc="open = false"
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
                  <span class="block truncate text-xs text-slate-500 dark:text-slate-400">{{ me?.email ?? me?.oid ?? '' }}</span>
               </span>
            </div>
            <div class="px-3 pb-2"><ThemeSlider /></div>
            <div class="my-1 border-t border-slate-200 dark:border-white/10" />
            <button :class="itemCls" role="menuitem" title="Copy your Entra object id" @click="copyId">
               {{ copied ? 'Copied' : 'Copy user id' }}
            </button>
            <button :class="[itemCls, 'flex items-center justify-between']" role="menuitem" aria-keyshortcuts="Control+K" @click="openPalette">
               Command palette
               <kbd class="rounded border border-slate-200 px-1.5 py-0.5 text-[10px] text-slate-500 dark:border-white/10 dark:text-slate-400">Ctrl K</kbd>
            </button>
            <div class="my-1 border-t border-slate-200 dark:border-white/10" />
            <button
               class="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-rose-600 transition-colors duration-200 hover:bg-rose-500/10 dark:text-rose-400"
               role="menuitem" @click="signOut">
               <Icon name="lucide:log-out" /> Sign out
            </button>
         </div>
      </Transition>
   </div>
</template>

<script setup lang="ts">
const
   itemCls = 'w-full rounded-xl px-3 py-2 text-left text-sm text-slate-700 transition-colors duration-200 hover:bg-indigo-500/10 dark:text-slate-200',
   photoSrc = '/api/admin/photo',
   open = ref(false),
   photoOk = ref(false),
   copied = ref(false),
   root = ref<HTMLElement>(),
   me = ref<MeResponse>(),
   palette = useState('palette-open', () => false),
   initials = computed(() => {
      const
         raw = me.value?.name ?? '?',
         words = (raw.includes(',') ? raw.split(',').reverse().join(' ') : raw).trim().split(/\s+/)
      return `${words[0]?.[0] ?? ''}${words.length > 1 ? words.at(-1)![0] : ''}`.toUpperCase()
   }),

   copyId = async () => {
      if (!me.value) return
      await navigator.clipboard.writeText(me.value.oid)
      copied.value = true
      setTimeout(() => { copied.value = false }, 1500)
   },

   openPalette = () => {
      open.value = false
      palette.value = true
   },

   signOut = async () => {
      await $fetch('/api/_auth/session', { method: 'DELETE' })
      location.assign(`https://login.microsoftonline.com/common/oauth2/v2.0/logout?post_logout_redirect_uri=${encodeURIComponent(`${location.origin}/admin`)}`)
   },

   onDocClick = (e: MouseEvent) => {
      root.value && !root.value.contains(e.target as Node) && (open.value = false)
   },

   onKey = (e: KeyboardEvent) => { e.key === 'Escape' && (open.value = false) }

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
