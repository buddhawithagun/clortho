export default defineNuxtConfig({
   compatibilityDate: '2026-12-08',
   modules: ['@nuxtjs/color-mode', '@nuxt/icon', 'nuxt-auth-utils'],
   icon: { mode: 'svg', serverBundle: 'local', clientBundle: { scan: true } },
   css: ['~/assets/scss/main.scss'],
   colorMode: { classSuffix: '' },
   postcss: {
      plugins: {
         '@tailwindcss/postcss': {},
         autoprefixer: {}
      }
   },
   routeRules: {
      '/admin/**': { headers: { 'cache-control': 'no-store' } }
   },
   nitro: {
      typescript: {
         tsConfig: {
            include: ['../types/**/*.d.ts'],
            compilerOptions: { types: ['node'] }
         }
      }
   },
   typescript: {
      strict: true,
      tsConfig: { include: ['../types/**/*.d.ts'] }
   }
})
