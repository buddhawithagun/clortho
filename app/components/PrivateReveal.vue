<template>
   <div ref="root" role="region" aria-labelledby="private-heading" class="mt-4 rounded-2xl bg-white/70 dark:bg-slate-900/60 border-2 border-amber-500 dark:border-amber-400 p-4">
      <p id="private-heading" role="alert" class="tracking-tight font-semibold text-amber-600 dark:text-amber-400">
         Private key, shown exactly once. It is not stored anywhere. Copy it now.
      </p>
      <div class="mt-3 flex gap-2">
         <button class="rounded-xl border border-slate-300 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/5 transition-all duration-200 px-3 py-1 text-sm" title="Copy the private key as PEM PKCS#8" @click="copy(result.privatePkcs8)">
            Copy Private Key
         </button>
         <button class="rounded-xl border border-slate-300 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/5 transition-all duration-200 px-3 py-1 text-sm" title="Copy the private key as a JWK" @click="copy(privateJwkJson)">
            Copy private JWK
         </button>
         <button class="ml-auto rounded-xl border border-slate-300 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/5 transition-all duration-200 px-3 py-1 text-sm" title="Hide the private key. It cannot be shown again." @click="dismiss">
            I copied it, dismiss
         </button>
      </div>
      <p v-if="copied" role="status" class="mt-2 text-sm text-emerald-600 dark:text-emerald-400">Copied.</p>
      <JsonBlock class="mt-3" :code="privateJwkJson" />
   </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{ dismiss: [] }>()

const
   { result } = defineProps<{ result: GenerateResponse }>(),
   root = useTemplateRef<HTMLElement>('root'),
   copied = ref(false),
   privateJwkJson = computed(() => JSON.stringify(result.privateJwk, null, 2)),
   copy = async (text: string) => {
      await navigator.clipboard.writeText(text)
      copied.value = true
   },
   dismiss = async () => {
      emit('dismiss')
      await nextTick()
      document.getElementById('keys-heading')?.focus()
   }

onMounted(async () => {
   await nextTick()
   root.value?.scrollIntoView({
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start'
   })
})
onBeforeUnmount(() => { copied.value = false })
</script>
