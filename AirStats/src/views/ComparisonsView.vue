<template>
  <div class="bg-off-white min-h-screen w-full">
    <AppNavbar />
    <div class="grid grid-cols-[1fr_6fr]">
      <AppSideBar :filters="['cidade', 'ano', 'propriedade']" />
      <div></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import AppNavbar from '@/components/AppNavbar.vue'
import AppSideBar from '@/components/AppSideBar.vue'
</script>
