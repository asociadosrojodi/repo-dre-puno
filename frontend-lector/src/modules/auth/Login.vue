<script setup lang="ts">
  import { onMounted, ref } from 'vue'
  import LoginOne from './templates/auth-one/Login.vue'
  import LoginTwo from './templates/auth-two/Login.vue'
  import store from '@/common/store'
  import repository from './repository'
  import Overlay from '@/common/ui/components/Overlay.vue'

  const loading = ref(true)

  let institutionLoginComponent = ref<null | string>()
  const getEmailFromStorage = () => {
    const data = ref(store.getters['getSettings'])
    institutionLoginComponent.value = data.value.institutionLoginComponent
  }

  const getAppInfo = () => {
    repository.getAppName().then(async ({ data }) => {
      loading.value = false
      store.commit('setSettings', data)
      getEmailFromStorage()
    })
  }

  onMounted(() => {
    getAppInfo()
  })
</script>

<template>
  <div :class="loading ? 'h-0 opacity-0' : 'opacity-100'">
    <template v-if="!institutionLoginComponent">
      <div>LOGIN DEFAULT</div>
    </template>
    <LoginOne v-else-if="institutionLoginComponent === 'loginOne'" />
    <LoginTwo v-else-if="institutionLoginComponent === 'loginTwo'" />
  </div>

  <Overlay
    :loader="loading"
    title=" Cargando..."
  />
</template>

<style>
  .hidden-text {
    width: 0;
    opacity: 0;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .visible-text {
    width: fit-content;
    opacity: 1;
  }
</style>
