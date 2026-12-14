<template>
   <div class="text-right">
      <button
         class="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/5 transition-all duration-200 px-3 py-1 text-sm"
         :disabled="busy" :aria-busy="busy" title="Fetch the public JWKS anonymously from this browser" @click="check">
         <Icon :name="busy ? 'lucide:loader-circle' : 'lucide:globe'" :class="{ 'animate-spin': busy }" />
         {{ busy ? 'Checking…' : 'Check public visibility' }}
      </button>
      <p
         role="status" aria-live="polite"
         class="mt-1 h-8 max-w-xs text-xs transition-opacity duration-700"
         :class="[message ? 'opacity-100' : 'opacity-0', ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400']">
         {{ shown }}
      </p>
   </div>
</template>

<script setup lang="ts">
const
   { setName } = defineProps<{ setName: string }>(),
   busy = ref(false),
   ok = ref(false),
   message = ref(''),
   shown = ref(''),
   hideSignal = useState('visibility-hide', () => 0),

   check = async () => {
      busy.value = true
      message.value = ''
      try {
         const
            res = await fetch(`/${setName}/.well-known/jwks.json`, { credentials: 'omit', cache: 'no-store' }),
            body = await res.json() as { keys?: unknown[] }
         ok.value = res.ok
         message.value = res.ok
            ? `Anonymous fetch OK: ${body.keys?.length ?? 0} key(s) visible from this browser (one observation, not global propagation)`
            : `Public endpoint returned ${res.status}`
      } catch {
         ok.value = false
         message.value = 'Public endpoint unreachable from this browser'
      } finally {
         busy.value = false
         shown.value = message.value
         clearTimeout(timer)
         timer = setTimeout(() => message.value = '', 4000)
      }
   }

let timer: ReturnType<typeof setTimeout> | undefined

watch(hideSignal, () => (clearTimeout(timer), message.value = '', shown.value = ''))
onBeforeUnmount(() => clearTimeout(timer))
</script>
