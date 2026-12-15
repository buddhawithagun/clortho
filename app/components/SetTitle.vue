<template>
   <div class="min-w-0 flex-1">
      <form v-if="editing" class="flex items-start gap-2" aria-label="Rename set" @submit.prevent="run" @keydown.esc="cancel">
         <NameInput v-model="to" v-model:available="free" :current="setName" large label="New set name" class="min-w-0 flex-1" />
         <button
            :disabled="busy || !free" :aria-busy="busy" title="Rename (Enter)"
            class="mt-1.5 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-3 py-1.5
               text-sm text-white transition-all duration-200 hover:from-indigo-400 hover:to-violet-400 disabled:opacity-50">
            <Icon name="lucide:check" />
            {{ busy ? 'Renaming…' : 'Rename' }}
         </button>
         <button type="button" title="Cancel (Esc)" class="mt-1.5 rounded-xl px-3 py-1.5 text-sm text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5" @click="cancel">
            Cancel
         </button>
      </form>
      <h1 v-else class="group flex items-center gap-2">
         <span class="truncate font-mono text-3xl font-semibold tracking-tight text-indigo-600 dark:text-indigo-400">{{ setName }}</span>
         <button
            v-if="renamable" aria-label="Rename set" title="Rename"
            class="rounded-lg p-1 text-slate-400 opacity-0 transition-opacity duration-200 hover:text-indigo-600
               focus-visible:opacity-100 group-hover:opacity-100 dark:hover:text-indigo-400"
            @click="edit">
            <Icon name="lucide:pencil" class="size-5" />
         </button>
      </h1>
      <p v-if="editing" class="mt-1 mb-3 text-xs text-amber-600 dark:text-amber-400">
         The JWKS URL moves to the new name. Verifiers using the old URL must be updated.
      </p>
      <p v-if="error" role="alert" class="mt-1 mb-3 text-sm text-rose-600 dark:text-rose-400">{{ error }}</p>
   </div>
</template>

<script setup lang="ts">
const
   { setName, renamable } = defineProps<{ setName: string, renamable: boolean }>(),
   editing = ref(false),
   to = ref(''),
   free = ref(false),
   busy = ref(false),
   error = ref(''),

   hideVisibility = useState('visibility-hide', () => 0),

   edit = () => (hideVisibility.value++, to.value = setName, error.value = '', editing.value = true),
   cancel = () => editing.value = false,

   run = async () => {
      if (!free.value) return
      busy.value = true
      error.value = ''
      try {
         const { setName: renamed } = await adminFetch<{ setName: string }>(
            `/api/admin/sets/${setName}/rename`, { method: 'POST', body: { to: to.value.trim().toLowerCase() } })
         await navigateTo(`/admin/${renamed}`)
      } catch (e) {
         error.value = (e as Error).message
      } finally {
         busy.value = false
      }
   }
</script>
