<template>
   <p v-if="!tokens.length" class="text-sm text-slate-500 dark:text-slate-400">{{ t('tokens.empty') }}</p>
   <table v-else class="w-full text-left text-sm">
      <thead class="text-xs text-slate-500 dark:text-slate-400">
         <tr>
            <th scope="col" class="py-1 pr-3 font-medium">{{ t('tokens.nameLabel') }}</th>
            <th scope="col" class="py-1 pr-3 font-medium">{{ t('tokens.created') }}</th>
            <th scope="col" class="py-1 pr-3 font-medium">{{ t('tokens.lastUsed') }}</th>
            <th scope="col" class="py-1 pr-3 font-medium">{{ t('tokens.expires') }}</th>
            <th scope="col" class="py-1"><span class="sr-only">{{ t('tokens.revoke') }}</span></th>
         </tr>
      </thead>
      <tbody>
         <tr v-for="tok in tokens" :key="tok.id" class="border-t border-slate-200 dark:border-white/10">
            <td class="py-2 pr-3 font-medium">{{ tok.name }}</td>
            <td class="py-2 pr-3">{{ day(tok.createdAt) }}</td>
            <td class="py-2 pr-3">{{ day(tok.lastUsedAt) }}</td>
            <td class="py-2 pr-3">{{ day(tok.expiresAt) }}</td>
            <td class="py-2 text-right">
               <button
                  type="button"
                  :class="[
                     'inline-flex items-center gap-1 rounded-xl border px-3 py-1 text-xs transition-colors duration-200',
                     armed === tok.id
                        ? 'border-rose-500 bg-rose-600 text-white hover:bg-rose-700'
                        : 'border-slate-300 hover:text-rose-600 dark:border-white/10 dark:hover:text-rose-400'
                  ]"
                  @click="click(tok.id)" @blur="armed = ''" @keydown.esc.stop="armed = ''">
                  <Icon name="lucide:trash-2" aria-hidden="true" />
                  {{ t(armed === tok.id ? 'tokens.confirm' : 'tokens.revoke') }}
               </button>
            </td>
         </tr>
      </tbody>
   </table>
</template>

<script setup lang="ts">
const emit = defineEmits<{ revoke: [id: string] }>()

const
   { tokens } = defineProps<{ tokens: ApiTokenView[] }>(),
   armed = ref(''),
   { t } = useMsg(),

   day = (iso?: string) => iso ? new Date(iso).toLocaleDateString() : t('tokens.never'),

   click = (id: string) => armed.value === id
      ? (armed.value = '', emit('revoke', id))
      : armed.value = id
</script>
