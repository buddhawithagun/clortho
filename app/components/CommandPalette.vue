<template>
   <div v-if="open" role="dialog" aria-modal="true" aria-label="Command palette" class="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm pt-24" @click.self="open = false">
      <div class="mx-auto w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden">
         <input
            ref="input" v-model="query" placeholder="Jump to set or action…" aria-label="Search commands" aria-controls="palette-results"
            class="w-full border-b border-slate-200 dark:border-white/10 bg-transparent px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500/50"
            @keydown.escape="open = false" @keydown.enter="go(filtered[0])">
         <ul id="palette-results" aria-label="Commands" class="max-h-64 overflow-y-auto py-1">
            <li v-for="c in filtered" :key="c.label">
               <button class="w-full px-4 py-2 text-left text-sm transition-all duration-200 hover:bg-indigo-500/10 dark:hover:bg-indigo-500/10" @click="go(c)">
                  {{ c.label }}
               </button>
            </li>
            <li v-if="!filtered.length" class="px-4 py-2 text-sm text-slate-500 dark:text-slate-400">No matches</li>
         </ul>
      </div>
   </div>
</template>

<script setup lang="ts">
const
   open = useState('palette-open', () => false),
   query = ref(''),
   input = ref<HTMLInputElement>(),
   route = useRoute(),
   commands = computed(() => {
      const base = [{ label: 'Go to sets list', to: '/admin' }]
      const name = query.value.trim().toLowerCase()
      return name && !name.includes(' ')
         ? [...base, { label: `Open set "${name}"`, to: `/admin/${name}` }]
         : base
   }),
   filtered = computed(() =>
      commands.value.filter(c => c.label.toLowerCase().includes(query.value.trim().toLowerCase()))),

   go = (c?: { to: string }) => {
      if (!c) return
      open.value = false
      query.value = ''
      navigateTo(c.to)
   },

   onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
         e.preventDefault()
         open.value = !open.value
         open.value && nextTick(() => input.value?.focus())
      }
   }

watch(() => route.fullPath, () => { open.value = false })
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>
