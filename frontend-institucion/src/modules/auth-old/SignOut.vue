<script setup lang="ts">
  import router from '@/router'
  import domain from './domain'

  const signOut = () => {
    domain.logout().finally(() => {
      router.push('/')
    })
  }

  signOut()
</script>
<template></template>
