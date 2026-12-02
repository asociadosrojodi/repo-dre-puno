<script setup lang="ts">
  import PageLayout from '@/common/ui/components/layout/PageLayout.vue'
  import { ref } from 'vue'
  import { SystemConfigurationModel } from '../models'
  import General from './sections/General.vue'
  import Icons from './sections/Icons.vue'
  import ListLoader from '@/common/ui/components/ListLoader.vue'
  import store from '@/common/store'
  import domain from '../domain'
  import { modalHandle } from '@/common/ui/services/modal.service'
  import Banner from './sections/Banner.vue'
  import { toastError } from '@/common/ui/services/toast.service'

  // Refs
  const config = ref<SystemConfigurationModel>()
  const loading = ref(false)
  const errorMessage = ref<string>()

  // Methods
  const fetch = () => {
    loading.value = true
    errorMessage.value = undefined
    domain
      .getConfig()
      .then(({ data }) => {
        config.value = data
        store.commit('setSettings', data)
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally(() => {
        loading.value = false
      })
  }

  const handleUpdate = () => {
    modalHandle(async () => {
      const result = await domain.getConfig()

      config.value = result.data
      store.commit('setSettings', result.data)
    })
  }

  // Init
  fetch()
</script>

<template>
  <ListLoader
    :loading="loading"
    :errorMessage="errorMessage"
    @try="fetch()"
  ></ListLoader>

  <PageLayout
    v-if="!loading && errorMessage === undefined"
    translate="no"
  >
    <template #title> ⚙️ Configuración del sistema </template>
    <div class="flex flex-col space-y-5 p-5">
      <General
        :config="config"
        @update="handleUpdate"
      ></General>

      <Icons
        :config="config"
        @update="handleUpdate"
      ></Icons>

      <Banner
        :config="config"
        @update="handleUpdate"
      ></Banner>
    </div>
  </PageLayout>
</template>
