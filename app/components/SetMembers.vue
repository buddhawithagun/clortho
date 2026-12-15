<template>
   <div class="rounded-lg text-sm">
      <div class="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
         <span class="font-medium text-slate-600 dark:text-slate-300">Owner</span>
         <a
            v-if="owner?.email" :href="`mailto:${owner.email}`" :title="`Email ${owner.email}`"
            class="underline decoration-dotted underline-offset-2 hover:text-indigo-600 dark:hover:text-indigo-400">
            {{ owner.name }}</a>
         <span v-else>{{ owner?.name ?? 'none' }}</span>
         <TransferOwner v-if="canManage" :set-name="setName" :owner="owner" :admins="admins" :keys="keys" @saved="emit('saved')" />
      </div>
      <div class="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
         <span class="font-medium text-slate-600 dark:text-slate-300 h-5">Admins</span>
         <span v-if="!admins.length && !editing">none</span>
         <span v-for="a in editing ? [] : admins" :key="label(a)" class="rounded-full bg-slate-500/10 px-2 py-0.5 ring-1 ring-slate-500/30">{{ label(a) }}</span>
         <Transition name="swap">
         <button
            v-if="canManage && !editing" class="inline-flex items-center gap-1 transition-colors duration-200 hover:text-indigo-600 dark:hover:text-indigo-400"
            title="Edit set admins" aria-label="Edit set admins" @click="begin">
            <Icon name="lucide:pencil" /> Edit
         </button>
         </Transition>
      </div>
      <Transition name="slide-y">
      <div v-if="editing" class="grid"><div class="min-h-0 space-y-2 pt-2">
         <div v-for="(a, i) in draft" :key="i" class="flex items-center gap-2 text-xs">
            <span class="rounded-full bg-slate-500/10 px-2 py-0.5 ring-1 ring-slate-500/30">{{ label(a) }}</span>
            <button
               class="rounded-lg border border-rose-300 px-2 py-0.5 text-rose-600 transition-all duration-200 hover:bg-rose-50 dark:border-rose-400/30 dark:text-rose-400 dark:hover:bg-rose-400/10"
               :title="`Remove ${label(a)}`" @click="draft.splice(i, 1)">Remove</button>
         </div>
         <div class="flex flex-wrap items-center gap-2">
            <input
               v-model="email" type="email" placeholder="email" :list="listId" aria-label="Admin email"
               class="w-56 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs focus:outline-none
                  focus:ring-2 focus:ring-indigo-500/50 dark:border-white/10 dark:bg-slate-900"
               @input="autofill" @keydown.enter="add">
            <input
               v-model="name" type="text" placeholder="name (optional)" aria-label="Admin name"
               class="w-40 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs focus:outline-none
                  focus:ring-2 focus:ring-indigo-500/50 dark:border-white/10 dark:bg-slate-900"
               @keydown.enter="add">
            <datalist :id="listId">
               <option v-for="[value, text] in suggestions" :key="value" :value="value">{{ text }}</option>
            </datalist>
            <button
               :disabled="!email.trim()"
               class="rounded-lg border border-slate-300 px-2 py-1 text-xs transition-all duration-200
                  hover:bg-slate-100 disabled:opacity-50 dark:border-white/10 dark:hover:bg-white/5"
               title="Add this admin" @click="add">Add</button>
         </div>
         <p v-if="error" role="alert" class="text-xs text-rose-600 dark:text-rose-400">{{ error }}</p>
         <div class="flex gap-2">
            <button
               :disabled="busy"
               class="rounded-lg bg-emerald-600 px-2 py-1 text-xs text-white transition-all duration-200
                  hover:bg-emerald-500 disabled:opacity-50"
               title="Save admin list" @click="save">Save</button>
            <button
               class="rounded-lg border border-slate-300 px-2 py-1 text-xs transition-all duration-200
                  hover:bg-slate-100 dark:border-white/10 dark:hover:bg-white/5"
               title="Discard changes" @click="editing = false">Cancel</button>
         </div>
      </div></div>
      </Transition>
   </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{ saved: [] }>()

const
   { setName, owner, admins, canManage, keys } = defineProps<{
      setName: string, owner: SetMember | null, admins: SetMemberRef[], canManage: boolean, keys: KeyView[]
   }>(),
   listId = useId(),
   editing = ref(false),
   draft = ref<SetMemberRef[]>([]),
   email = ref(''),
   name = ref(''),
   busy = ref(false),
   error = ref(''),
   label = (m: SetMemberRef) => m.name ?? m.email ?? m.id ?? 'unknown',
   suggestions = computed(() => {
      const taken = new Set([owner?.email, ...draft.value.map(a => a.email)].filter(Boolean)
         .map(e => e!.toLowerCase()))
      return [...new Map(keys.filter(k => k.owner.includes('@')).map(k => [k.owner, k.ownerName ?? k.owner]))
         .entries()].filter(([value]) => !taken.has(value.toLowerCase()))
   }),

   begin = () => (draft.value = admins.map(a => ({ ...a })), email.value = '', name.value = '',
      error.value = '', editing.value = true),

   autofill = () => {
      const hit = suggestions.value.find(([value]) => value === email.value)
      hit && hit[1] !== hit[0] && (name.value = hit[1])
   },

   add = () => {
      const value = email.value.trim()
      if (!value) return
      draft.value.push({ email: value, ...name.value.trim() && { name: name.value.trim() } })
      email.value = ''
      name.value = ''
   },

   save = async () => {
      busy.value = true
      error.value = ''
      try {
         await adminFetch(`/api/admin/sets/${setName}/members`, { method: 'PUT', body: { admins: draft.value } })
         editing.value = false
         emit('saved')
      } catch (e) {
         error.value = (e as Error).message
      } finally {
         busy.value = false
      }
   }
</script>
