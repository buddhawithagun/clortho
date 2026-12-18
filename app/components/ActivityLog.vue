<template>
   <div class="rounded-2xl bg-white/70 dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 p-4">
      <h2><button
         :aria-expanded="open" :aria-controls="listId" :title="t('activity.headingTitle')"
         class="inline-flex items-center gap-1.5 text-lg font-semibold tracking-tight transition-colors duration-200
            hover:text-indigo-600 dark:hover:text-indigo-400"
         @click="toggle">
         <Icon :name="open ? 'lucide:chevron-down' : 'lucide:chevron-right'" aria-hidden="true" />
         {{ t('activity.heading') }}
      </button></h2>
      <Transition name="slide-y">
      <div v-if="open" :id="listId" class="mt-3 text-sm">
         <p v-if="loading" role="status" class="text-slate-500 dark:text-slate-400">{{ t('activity.loading') }}</p>
         <p v-else-if="error" role="alert" class="text-rose-600 dark:text-rose-400">{{ error }}</p>
         <p v-else-if="!entries.length" class="text-slate-500 dark:text-slate-400">{{ t('activity.empty') }}</p>
         <template v-else>
            <ol class="space-y-1.5" :aria-label="t('activity.listLabel')">
               <li
                  v-for="(e, i) in shown" :key="`${e.at}:${i}`"
                  class="flex flex-wrap items-baseline gap-x-2 border-b border-slate-200/60 pb-1.5 dark:border-white/5">
                  <time :datetime="e.at" :title="e.at" class="text-xs text-slate-500 dark:text-slate-400">
                     {{ new Date(e.at).toLocaleString() }}
                  </time>
                  <span class="font-medium">{{ e.actor }}</span>
                  <span>{{ label(e.action) }}</span>
                  <span v-if="e.kid" :title="e.kid" class="font-mono text-xs">{{ e.kid.slice(0, 8) }}…</span>
                  <span v-if="e.detail" class="text-xs text-slate-500 dark:text-slate-400">{{ e.detail }}</span>
               </li>
            </ol>
            <button
               v-if="entries.length > limit" :aria-pressed="all"
               class="mt-2 text-xs text-slate-500 transition-colors duration-200 hover:text-indigo-600
                  dark:text-slate-400 dark:hover:text-indigo-400"
               @click="all = !all">
               {{ t(all ? 'activity.showLess' : 'activity.showAll', { count: entries.length }) }}
            </button>
         </template>
      </div>
      </Transition>
   </div>
</template>

<script setup lang="ts">
const
   { setName } = defineProps<{ setName: string }>(),
   limit = 20,
   open = ref(false),
   all = ref(false),
   loading = ref(false),
   error = ref(''),
   entries = ref<AuditEntry[]>([]),
   listId = useId(),
   { t } = useMsg(),
   shown = computed(() => all.value ? entries.value : entries.value.slice(0, limit)),

   label = (action: string) => {
      const
         key = `activity.actions.${action.replace(/\.(\w)/g, (_, c: string) => c.toUpperCase())}` as MessageKey,
         text = t(key)
      return text === key ? action : text
   },

   load = async () => {
      loading.value = true
      error.value = ''
      try {
         entries.value = (await adminFetch<{ entries: AuditEntry[] }>(`/api/admin/sets/${setName}/audit`)).entries
      } catch (e) {
         error.value = (e as Error).message
      } finally {
         loading.value = false
      }
   },

   toggle = () => (open.value = !open.value) && load()
</script>
