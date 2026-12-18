<template>
   <div class="min-h-screen">
      <a
         href="#main"
         class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:px-3 focus:py-2 focus:bg-neutral-900 focus:text-white">
         {{ t('layout.skip') }}
      </a>
      <header
         class="sticky top-0 z-40 border-b border-slate-200/60 bg-white/60 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/60">
         <nav class="mx-auto flex max-w-5xl items-center justify-between px-6 py-3">
            <NuxtLink to="/admin" class="flex items-center gap-2.5">
               <img v-if="brand.logo" :src="brand.logo" alt="" class="h-6 w-6">
               <span v-else class="h-6 w-6 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 shadow-sm" />
               <span
                  class="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text font-semibold tracking-tight text-transparent dark:from-indigo-400 dark:to-violet-400">
                  {{ brand.name }}
               </span>
            </NuxtLink>
            <ProfileMenu />
         </nav>
      </header>
      <main id="main" tabindex="-1" class="mx-auto max-w-5xl px-6 py-6">
         <slot />
      </main>
      <footer class="mx-auto max-w-5xl px-6 py-8 text-xs text-slate-500 dark:text-slate-400">
         {{ brand.tagline }}
      </footer>
      <Toaster />
   </div>
</template>

<script setup lang="ts">
const
   { brand } = useAppConfig(),
   { t } = useMsg()
</script>
