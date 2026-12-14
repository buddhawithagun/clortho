<template>
   <div role="radiogroup" aria-label="Color theme" class="relative grid grid-cols-3 rounded-full bg-slate-100 p-1 text-xs dark:bg-white/5">
      <span
         v-if="mounted" aria-hidden="true"
         class="absolute inset-y-1 w-1/3 rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 shadow-sm transition-transform duration-200"
         :style="{ transform: `translateX(${index * 100}%)` }" />
      <button
         v-for="(opt, i) in options" :key="opt"
         class="relative z-10 rounded-full py-1 capitalize transition-colors duration-200"
         :class="mounted && i === index ? 'text-white' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'"
         role="radio" :aria-checked="mounted && i === index" :title="`Use ${opt} theme`"
         @click="colorMode.preference = opt">
         {{ opt }}
      </button>
   </div>
</template>

<script setup lang="ts">
const
   colorMode = useColorMode(),
   options = ['system', 'light', 'dark'],
   mounted = ref(false),
   index = computed(() => Math.max(0, options.indexOf(colorMode.preference)))

onMounted(() => { mounted.value = true })
</script>
