<template>
   <main class="mx-auto mt-24 max-w-md rounded-2xl border border-slate-200 p-8 text-center dark:border-white/10">
      <h1 class="text-2xl font-semibold">{{ t('signedOut.heading') }}</h1>
      <p class="my-4 text-slate-500 dark:text-slate-400">
         {{ t('signedOut.body') }}
      </p>
      <a href="/auth/login" class="font-medium text-indigo-600 dark:text-indigo-400">{{ t('signedOut.signIn') }}</a>
   </main>
</template>

<script setup lang="ts">
definePageMeta({ layout: false })

const { t } = useMsg()
</script>