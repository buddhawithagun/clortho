<template>
   <div class="rounded-2xl bg-white/70 dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 p-4">
      <h2 id="generate-heading" class="text-lg tracking-tight font-semibold">Generate key</h2>
      <form class="mt-3 flex flex-wrap items-end gap-3" aria-labelledby="generate-heading" @submit.prevent="run">
         <fieldset class="text-sm">
            <legend>Algorithm</legend>
            <div class="mt-1 flex gap-1 rounded-xl border border-slate-300 p-1 dark:border-white/10">
               <label
                  v-for="a in algs" :key="a.value"
                  class="group relative cursor-pointer rounded-lg px-3 py-1.5 transition-colors duration-200
                     has-[:checked]:bg-indigo-700 has-[:checked]:text-white has-[:focus-visible]:ring-2
                     has-[:focus-visible]:ring-indigo-500/50 not-has-[:checked]:hover:bg-slate-100
                     dark:not-has-[:checked]:hover:bg-white/5">
                  <input v-model="alg" type="radio" name="alg" :value="a.value" class="sr-only" :aria-describedby="`alg-${a.value}`">
                  {{ a.value }} <span class="opacity-70">({{ a.curve }})</span>
                  <span
                     :id="`alg-${a.value}`" role="tooltip"
                     class="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 w-64 -translate-x-1/2 rounded-lg
                        bg-slate-900 px-3 py-2 text-xs text-slate-100 opacity-0 shadow-xl transition-opacity duration-150
                        group-hover:opacity-100 group-has-[:focus-visible]:opacity-100 dark:bg-slate-700">
                     {{ a.tip }}
                  </span>
               </label>
            </div>
         </fieldset>
         <button
            :disabled="busy" :aria-busy="busy" :title="`Generate a new ${alg} key pair and publish the public half`"
            class="inline-flex items-center gap-1.5 bg-gradient-to-r from-indigo-700 to-violet-700 text-white hover:from-indigo-800 hover:to-violet-800 rounded-xl shadow-lg shadow-indigo-500/20 transition-all duration-200 disabled:opacity-50 px-4 py-2 text-sm">
            <Icon :name="busy ? 'lucide:loader-circle' : 'lucide:key-round'" :class="{ 'animate-spin': busy }" aria-hidden="true" />
            {{ busy ? 'Generating…' : 'Generate' }}
         </button>
      </form>
      <Transition name="fade">
      <p v-if="error" role="alert" class="mt-2 text-sm text-rose-600 dark:text-rose-400">{{ error }}</p>
      </Transition>
      <Transition name="fade">
      <p v-if="unknown" role="alert" class="mt-2 text-sm text-amber-600 dark:text-amber-400">
         Outcome unknown: the request may or may not have completed. Refresh the key list and
         reconcile by creation time. If an abandoned key was published, revoke it. Private
         material cannot be recovered.
      </p>
      </Transition>
      <Transition name="pop">
      <PrivateReveal v-if="result" :result="result" @dismiss="result = undefined" />
      </Transition>
   </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{ done: [] }>()

const
   { setName, description } = defineProps<{ setName: string, description?: string }>(),
   alg = ref<GenAlg>('ES256'),
   algs: { value: GenAlg, curve: string, tip: string }[] = [
      { value: 'RS256', curve: 'RSA 3072', tip: 'RSA signature with SHA-256. Supported everywhere, including older libraries. Largest keys and tokens, slowest signing.' },
      { value: 'ES256', curve: 'P-256', tip: 'ECDSA on the NIST P-256 curve. Small keys and signatures, widely supported. The recommended default.' },
      { value: 'EdDSA', curve: 'Ed25519', tip: 'Ed25519 signatures. Fastest and most misuse-resistant, but some verifiers and older JWT libraries do not support it yet.' }
   ],
   busy = ref(false),
   error = ref(''),
   unknown = ref(false),
   result = ref<GenerateResponse>(),

   run = async () => {
      busy.value = true
      error.value = ''
      unknown.value = false
      try {
         result.value = await adminFetch<GenerateResponse>(`/api/admin/sets/${setName}/generate`, {
            method: 'POST',
            body: { alg: alg.value, description }
         })
         emit('done')
      } catch (e) {
         const message = (e as Error).message
         message.includes('unknown outcome') ? unknown.value = true : error.value = message
         if ((e as Error).cause === 'urn:jwks:error:name-collision') emit('done')
      } finally {
         busy.value = false
      }
   }
</script>
