<template>
   <div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10 font-mono text-sm [&_pre]:p-3" v-html="html" />
</template>

<script setup lang="ts">
const
   { code } = defineProps<{ code: string }>(),
   { toHtml } = useJsonHighlight(),
   html = ref('')

watchEffect(async () => { html.value = await toHtml(code) })
</script>
