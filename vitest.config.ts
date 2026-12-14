import { defineConfig } from 'vitest/config'

export default defineConfig({
   test: {
      environment: 'node',
      include: ['tests/unit/**/*.test.ts', ...process.env.COSMOS_ENDPOINT ? ['tests/integration/**/*.test.ts'] : []]
   }
})
