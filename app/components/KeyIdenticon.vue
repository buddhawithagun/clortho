<template>
   <svg :viewBox="`0 0 5 5`" :width="size" :height="size" class="rounded-lg ring-1 ring-slate-200 dark:ring-white/10" role="img" :aria-label="`Key ${kid}`">
      <rect width="5" height="5" :fill="bg" />
      <rect v-for="c in cells" :key="`${c.x}-${c.y}`" :x="c.x" :y="c.y" width="1" height="1" :fill="fg" />
   </svg>
</template>

<script setup lang="ts">
const
   { kid, size = 32 } = defineProps<{ kid: string, size?: number }>(),
   bytes = computed(() => {
      const acc: number[] = []
      for (let i = 0; i < kid.length; i++) acc[i % 16] = (acc[i % 16] ?? 0) ^ kid.charCodeAt(i)
      return acc
   }),
   fg = computed(() => `hsl(${((bytes.value[0] ?? 0) * 360 / 256) | 0} 65% 45%)`),
   bg = computed(() => 'transparent'),
   cells = computed(() => {
      const out: { x: number, y: number }[] = []
      for (let y = 0; y < 5; y++)
         for (let x = 0; x < 3; x++) {
            const bit = (bytes.value[(y * 3 + x) % 16] ?? 0) & (1 << (y % 8))
            bit && (out.push({ x, y }), x < 2 && out.push({ x: 4 - x, y }))
         }
      return out
   })
</script>
