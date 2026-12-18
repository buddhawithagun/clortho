<template>
   <section class="space-y-8">
      <div>
         <h1 id="sets-heading" ref="heading" tabindex="-1" class="text-xl font-semibold tracking-tight">{{ t('setList.heading') }}</h1>
         <p v-if="error" role="alert" class="mt-4 text-sm text-rose-600 dark:text-rose-400">{{ error }}</p>
         <TransitionGroup v-else name="list" tag="ul" class="relative mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <li v-for="s in sorted" :key="s.setName">
               <SetCard :set="s" :data-set="s.setName" />
            </li>
            <li
               v-if="!sets.length && !pending" key="empty"
               class="col-span-full py-6 text-center text-sm text-slate-500 dark:text-slate-400">
               {{ t('setList.empty') }}
            </li>
         </TransitionGroup>
         <button
            v-if="cursor" :disabled="pending"
            class="mt-4 rounded-xl border border-slate-300 px-4 py-2 text-sm transition-all duration-200
               hover:bg-slate-100 disabled:opacity-50 dark:border-white/10 dark:hover:bg-white/5"
            :aria-busy="pending" @click="loadMore">
            {{ t('setList.loadMore') }}
         </button>
         <p role="status" class="sr-only">{{ announce }}</p>
      </div>
      <div
         class="rounded-2xl border border-slate-200 bg-white/70 p-6 backdrop-blur
            dark:border-white/10 dark:bg-slate-900/60">
         <h2 class="font-semibold tracking-tight">{{ t('setList.newHeading') }}</h2>
         <form class="mt-3 flex items-start gap-2" @submit.prevent="create">
            <NameInput v-model="newName" v-model:available="free" :placeholder="t('setList.newPlaceholder')" :label="t('rename.newName')" class="w-64" />
            <button
               :disabled="!free" :title="t(free ? 'setList.newTitle' : 'setList.newDisabledTitle')"
               class="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-700 to-violet-700 px-4 py-2 text-sm
                  text-white shadow-lg shadow-indigo-500/20 transition-all duration-200 hover:from-indigo-800
                  hover:to-violet-800 disabled:opacity-50">
               <Icon name="lucide:plus" aria-hidden="true" /> {{ t('setList.newSubmit') }}
            </button>
         </form>
         <p class="mt-3 text-sm text-slate-500 dark:text-slate-400">
            {{ t('setList.newHint') }}
         </p>
      </div>
   </section>
</template>

<script setup lang="ts">
const
   sets = ref<SetSummary[]>([]),
   cursor = ref<string | null>(null),
   pending = ref(false),
   error = ref(''),
   announce = ref(''),
   newName = ref(''),
   free = ref(false),
   heading = useTemplateRef<HTMLHeadingElement>('heading'),
   { t } = useMsg(),
   sorted = computed(() => [...sets.value].sort((a, b) => a.setName.localeCompare(b.setName))),

   load = async (token?: string) => {
      pending.value = true
      error.value = ''
      try {
         const page = await adminFetch<SetListResponse>(
            `/api/admin/sets${token ? `?cursor=${encodeURIComponent(token)}` : ''}`)
         sets.value = token ? [...sets.value, ...page.sets] : page.sets
         cursor.value = page.continuationToken
      } catch (e) {
         error.value = (e as Error).message
      } finally {
         pending.value = false
      }
   },

   loadMore = async () => {
      const
         seen = new Set(sets.value.map(s => s.setName)),
         before = sets.value.length
      if (!cursor.value) return
      announce.value = ''
      await load(cursor.value)
      error.value || (announce.value = t('setList.loaded', { count: sets.value.length - before }))
      if (cursor.value || error.value) return
      await nextTick()
      const fresh = [...document.querySelectorAll<HTMLElement>('a[data-set]')]
         .find(a => !seen.has(a.dataset.set ?? ''))
      fresh ? fresh.focus() : heading.value?.focus()
   },

   create = () => free.value && navigateTo(`/admin/${newName.value.trim().toLowerCase()}`)

onMounted(() => load())
</script>
