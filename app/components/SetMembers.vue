<template>
   <div class="rounded-lg text-sm">
      <div class="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
         <span class="font-medium text-slate-600 dark:text-slate-300">{{ t('owner.label') }}</span>
         <a
            v-if="owner?.email" :href="`mailto:${owner.email}`" :title="t('owner.emailTitle', { email: owner.email })"
            class="underline decoration-dotted underline-offset-2 hover:text-indigo-600 dark:hover:text-indigo-400">
            {{ owner.name }}</a>
         <span v-else>{{ owner?.name ?? t('common.none') }}</span>
         <TransferOwner v-if="canManage" :set-name="setName" :owner="owner" :admins="admins" :keys="keys" @saved="emit('saved')" />
      </div>
      <div class="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
         <span class="font-medium text-slate-600 dark:text-slate-300 h-5">{{ t('members.label') }}</span>
         <span v-if="!admins.length && !editing">{{ t('common.none') }}</span>
         <span v-for="a in editing ? [] : admins" :key="label(a)" class="rounded-full bg-slate-500/10 px-2 py-0.5 ring-1 ring-slate-500/30">{{ label(a) }}</span>
         <Transition name="swap">
         <button
            v-if="canManage && !editing" ref="editBtn" class="inline-flex items-center gap-1 transition-colors duration-200 hover:text-indigo-600 dark:hover:text-indigo-400"
            :title="t('members.editTitle')" :aria-label="t('members.editTitle')" @click="begin">
            <Icon name="lucide:pencil" aria-hidden="true" /> {{ t('members.edit') }}
         </button>
         </Transition>
      </div>
      <Transition name="slide-y" @after-enter="emailInput?.focus()">
      <div v-if="editing" class="grid" @keydown.esc="close"><div class="min-h-0 space-y-2 pt-2">
         <AdminChips v-if="draft.length" ref="chips" :items="draft" :label="label" @remove="remove" />
         <div class="flex flex-wrap items-center gap-2">
            <input
               ref="emailInput" v-model="email" type="email" :placeholder="t('members.emailPlaceholder')" :list="listId" :aria-label="t('members.emailAria')" :aria-describedby="error ? `${listId}-err` : undefined"
               class="w-56 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs focus:outline-none
                  focus:ring-2 focus:ring-indigo-500/50 dark:border-white/10 dark:bg-slate-900"
               @input="autofill" @keydown.enter="add">
            <input
               v-model="name" type="text" :placeholder="t('common.nameOptional')" :aria-label="t('members.nameAria')"
               class="w-40 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs focus:outline-none
                  focus:ring-2 focus:ring-indigo-500/50 dark:border-white/10 dark:bg-slate-900"
               @keydown.enter="add">
            <datalist :id="listId"><option v-for="[value, text] in suggestions" :key="value" :value="value">{{ text }}</option></datalist>
            <button
               :disabled="!email.trim()"
               class="rounded-lg border border-slate-300 px-2 py-1 text-xs transition-all duration-200
                  hover:bg-slate-100 disabled:opacity-50 dark:border-white/10 dark:hover:bg-white/5"
               :title="t('members.addTitle')" @click="add">{{ t('members.add') }}</button>
         </div>
         <p v-if="error" :id="`${listId}-err`" role="alert" class="text-xs text-rose-600 dark:text-rose-400">{{ error }}</p>
         <div class="flex gap-2">
            <button
               :disabled="busy"
               class="rounded-lg bg-emerald-700 px-2 py-1 text-xs text-white transition-all duration-200
                  hover:bg-emerald-800 disabled:opacity-50"
               :title="t('members.saveTitle')" @click="save">{{ t('members.save') }}</button>
            <button
               class="rounded-lg border border-slate-300 px-2 py-1 text-xs transition-all duration-200
                  hover:bg-slate-100 dark:border-white/10 dark:hover:bg-white/5"
               :title="t('members.discardTitle')" @click="close">{{ t('common.cancel') }}</button>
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
   { toast } = useToast(),
   { t } = useMsg(),
   editBtn = useTemplateRef('editBtn'),
   emailInput = useTemplateRef('emailInput'),
   chips = useTemplateRef('chips'),
   label = (m: SetMemberRef) => m.name ?? m.email ?? m.id ?? t('members.unknown'),
   suggestions = computed(() => {
      const taken = new Set([owner?.email, ...draft.value.map(a => a.email)].filter(Boolean)
         .map(e => e!.toLowerCase()))
      return [...new Map(keys.filter(k => k.owner.includes('@')).map(k => [k.owner, k.ownerName ?? k.owner]))
         .entries()].filter(([value]) => !taken.has(value.toLowerCase()))
   }),

   begin = () => (draft.value = admins.map(a => ({ ...a })), email.value = '', name.value = '',
      error.value = '', editing.value = true),

   close = () => (editing.value = false, nextTick(() => editBtn.value?.focus())),

   remove = (i: number) => (draft.value.splice(i, 1), nextTick(() =>
      chips.value?.focus(i) || chips.value?.focus(i - 1) || emailInput.value?.focus())),

   autofill = () => {
      const hit = suggestions.value.find(([value]) => value === email.value)
      hit && hit[1] !== hit[0] && (name.value = hit[1])
   },

   add = () => {
      const value = email.value.trim()
      if (!value) return
      draft.value.push({ email: value, ...name.value.trim() && { name: name.value.trim() } })
      email.value = '', name.value = ''
   },

   save = async () => {
      busy.value = true, error.value = ''
      try {
         await adminFetch(`/api/admin/sets/${setName}/members`, { method: 'PUT', body: { admins: draft.value } })
         close(), emit('saved'), toast(t('members.updated'), 'success')
      } catch (e) {
         error.value = (e as Error).message
      } finally {
         busy.value = false
      }
   }
</script>
