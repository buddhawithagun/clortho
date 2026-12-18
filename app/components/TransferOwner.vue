<template>
   <span class="inline-flex flex-wrap items-center gap-2">
      <Transition name="slide" mode="out-in" @after-enter="(editing ? emailEl : triggerEl)?.focus()">
      <button
         v-if="!editing" ref="trigger"
         class="trigger inline-flex items-center gap-1 transition-colors duration-200 hover:text-indigo-600 dark:hover:text-indigo-400"
         :title="t('owner.transferTitle')" :aria-label="t('owner.transferAria')" @click="begin">
         <Icon name="lucide:arrow-right-left" aria-hidden="true" /> {{ t('owner.transfer') }}
      </button>
      <span v-else class="inline-flex flex-wrap items-center gap-2" @keydown.esc="editing = false">
         <input
            ref="emailInput" v-model="email" type="email" :placeholder="t('owner.emailPlaceholder')" :list="listId" :aria-label="t('owner.emailAria')" required
            :aria-invalid="!!error || undefined" :aria-describedby="error ? errorId : undefined"
            class="w-56 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs focus:outline-none
               focus:ring-2 focus:ring-indigo-500/50 dark:border-white/10 dark:bg-slate-900"
            @input="autofill" @keydown.enter="submit">
         <input
            v-model="name" type="text" :placeholder="t('common.nameOptional')" :aria-label="t('owner.nameAria')"
            class="w-40 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs focus:outline-none
               focus:ring-2 focus:ring-indigo-500/50 dark:border-white/10 dark:bg-slate-900"
            @keydown.enter="submit">
         <datalist :id="listId">
            <option v-for="[value, text] in suggestions" :key="value" :value="value">{{ text }}</option>
         </datalist>
         <button
            :disabled="busy || !email.trim()"
            class="rounded-lg bg-rose-700 px-2 py-1 text-xs text-white transition-all duration-200
               hover:bg-rose-800 disabled:opacity-50"
            :title="t('owner.confirmTitle')" @click="submit">{{ t('owner.transfer') }}</button>
         <button
            class="rounded-lg border border-slate-300 px-2 py-1 text-xs transition-all duration-200
               hover:bg-slate-100 dark:border-white/10 dark:hover:bg-white/5"
            :title="t('owner.keepTitle')" @click="editing = false">{{ t('common.cancel') }}</button>
      </span>
      </Transition>
      <span v-if="error" :id="errorId" role="alert" class="text-xs text-rose-600 dark:text-rose-400">{{ error }}</span>
   </span>
</template>

<script setup lang="ts">
const emit = defineEmits<{ saved: [] }>()

const
   { setName, owner, admins, keys } = defineProps<{
      setName: string, owner: SetMember | null, admins: SetMemberRef[], keys: KeyView[]
   }>(),
   listId = useId(),
   errorId = useId(),
   triggerEl = useTemplateRef<HTMLButtonElement>('trigger'),
   emailEl = useTemplateRef<HTMLInputElement>('emailInput'),
   editing = ref(false),
   email = ref(''),
   name = ref(''),
   busy = ref(false),
   error = ref(''),
   { toast } = useToast(),
   { t } = useMsg(),
   suggestions = computed(() => {
      const current = owner?.email?.toLowerCase()
      return [...new Map<string, string>([
         ...admins.filter(a => a.email).map(a => [a.email!, a.name ?? a.email!] as [string, string]),
         ...keys.filter(k => k.owner.includes('@')).map(k => [k.owner, k.ownerName ?? k.owner] as [string, string])
      ]).entries()].filter(([value]) => value.toLowerCase() !== current)
   }),

   begin = () => (email.value = '', name.value = '', error.value = '', editing.value = true),

   autofill = () => {
      const hit = suggestions.value.find(([value]) => value === email.value)
      hit && hit[1] !== hit[0] && (name.value = hit[1])
   },

   submit = async () => {
      if (!email.value.trim() || busy.value) return
      busy.value = true
      error.value = ''
      try {
         await adminFetch(`/api/admin/sets/${setName}/owner`, {
            method: 'PUT',
            body: { email: email.value.trim(), ...name.value.trim() && { name: name.value.trim() } }
         })
         toast(t('owner.transferred', { email: email.value.trim() }), 'success')
         editing.value = false
         emit('saved')
      } catch (e) {
         error.value = (e as Error).message
      } finally {
         busy.value = false
      }
   }
</script>
