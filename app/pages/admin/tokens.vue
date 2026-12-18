<template>
   <section>
      <div class="mb-3 flex items-center gap-3 text-sm">
         <NuxtLink
            to="/admin"
            class="inline-flex items-center gap-1 text-slate-500 transition-colors duration-200 hover:text-indigo-600
               dark:text-slate-400 dark:hover:text-indigo-400">
            <Icon name="lucide:arrow-left" aria-hidden="true" /> {{ t('tokens.back') }}
         </NuxtLink>
      </div>
      <h1 class="text-xl font-semibold tracking-tight">{{ t('tokens.myTitle') }}</h1>
      <p class="mt-2 text-sm text-slate-500 dark:text-slate-400">{{ t('tokens.myIntro') }}</p>
      <ApiTokens endpoint="/api/admin/tokens" open class="mt-8" />
   </section>
</template>

<script setup lang="ts">
const { t } = useMsg()
</script>
