import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const root = (p: string) => fileURLToPath(new URL(p, import.meta.url))

export default defineConfig({
   resolve: {
      alias: [
         { find: /^~~\//, replacement: root('./') },
         { find: /^#shared\//, replacement: root('./shared/') },
         { find: /^#shared$/, replacement: root('./shared/') },
         { find: /^~\//, replacement: root('./app/') }
      ]
   },
   test: {
      environment: 'node',
      include: ['test/**/*.test.ts']
   }
})
