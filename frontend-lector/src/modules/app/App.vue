<template>
  <router-view />
  <MainToast />
  <MainModal />
</template>

<script setup lang="ts">
  import '@/common/ui/catalog/charts/ChartjsConfig'
  import MainToast from './components/MainToast.vue'
  import MainModal from './components/MainModal.vue'
</script>
