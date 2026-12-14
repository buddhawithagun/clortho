import { fileURLToPath } from 'node:url'

const
   root = fileURLToPath(new URL('.', import.meta.url)).replaceAll('\\', '/'),
   types = `${root}types/**/*.d.ts`

export default defineNuxtConfig({
   compatibilityDate: '2026-12-08',
   modules: ['@nuxtjs/color-mode', '@nuxt/icon', 'nuxt-auth-utils'],
   icon: { mode: 'svg', serverBundle: 'local', clientBundle: { scan: true } },
   css: [`${root}app/assets/scss/main.scss`],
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
            include: [types],
            compilerOptions: { types: ['node'] }
         }
      }
   },
   typescript: {
      strict: true,
      tsConfig: { include: [types] }
   }
})
