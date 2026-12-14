<template>
   <button
      class="inline-flex items-center gap-1 rounded-xl shadow-lg shadow-rose-500/20 transition-all duration-200 px-2 py-1 text-xs text-white"
      :class="armed ? 'bg-rose-600 hover:bg-rose-500' : 'bg-gradient-to-r from-rose-500 to-red-500 hover:from-rose-400 hover:to-red-400'"
      :disabled="busy" :aria-busy="busy"
      :title="armed ? 'Click again to revoke immediately' : 'Remove this key from the JWKS now. Cannot be undone.'"
      :aria-label="armed ? `Confirm revoke key ${kid}` : `Revoke key ${kid}`" @click="run">
      <Icon name="lucide:ban" />
      {{ armed ? 'Really revoke now?' : 'Revoke' }}
   </button>
</template>

<script setup lang="ts">
const emit = defineEmits<{ done: [] }>()

const
   { setName, kid } = defineProps<{ setName: string, kid: string }>(),
   armed = ref(false),
   busy = ref(false),

   run = async () => {
      if (!armed.value) {
         armed.value = true
         setTimeout(() => { armed.value = false }, 4000)
         return
      }
      busy.value = true
      try {
         await adminFetch(`/api/admin/sets/${setName}/keys/${encodeURIComponent(kid)}/revoke`, {
            method: 'POST',
            body: {}
         })
         emit('done')
      } finally {
         armed.value = false
         busy.value = false
      }
   }
</script>
