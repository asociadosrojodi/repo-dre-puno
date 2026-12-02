<script setup lang="ts">
  import router from '@/router'
  import { onMounted } from 'vue'
  import domain from './domain'

  const signOut = () => {
    domain.logout().finally(() => {
      router.push('/')
    })
  }

  // signOut()
  onMounted(() => {
    signOut()
  })
</script>
<template>Logging out...</template>
