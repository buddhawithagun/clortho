<template>
   <NuxtLayout>
      <NuxtPage />
   </NuxtLayout>
</template>

<script setup lang="ts">
const { brand } = useAppConfig()
useHead({ titleTemplate: t => t ? `${t} · ${brand.name}` : brand.name })
</script>
