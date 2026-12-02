<script setup lang="ts">
  import PageLayout from '@/common/ui/components/layout/PageLayout.vue'
  import { onMounted, ref } from 'vue'
  import APhotoSection from './sections/APhotoSection.vue'
  import BInfoSection from './sections/BInfoSection.vue'
  import repository from '../repository'
  import ListLoader from '@/common/ui/components/ListLoader.vue'
  import { UserInfoResponse } from '../models'
  import store from '@/common/store'
  import { User } from '@/common/store/models'

  const loading = ref(true)
  const errorMessage = ref<string>()
  const data = ref<UserInfoResponse>()
  const avatar = ref<string>()

  const getUserInfo = () => {
    loading.value = true
    errorMessage.value = undefined
    repository
      .getUserInfo()
      .then(({ data }) => updateData(data))
      .catch((error) => {
        errorMessage.value = error.message
      })
      .finally(() => (loading.value = false))
  }

  const updateData = (result: UserInfoResponse) => {
    const user = store.getters['getUser'] as User
    user.name = result.name
    user.email = result.email
    user.avatar = result.profileAvatar
    store.commit('setUser', user)

    data.value = result
    avatar.value = result.profileAvatar ?? undefined
  }

  const updateAvatar = (newAvatar: string) => {
    const user = store.getters['getUser'] as User
    user.avatar = newAvatar
    store.commit('setUser', user)

    avatar.value = newAvatar
  }

  onMounted(() => {
    getUserInfo()
  })
</script>

<template>
  <PageLayout :border="false">
    <template #title> 👤 Perfil </template>

    <div
      v-if="data"
      class="flex flex-col space-y-5 p-5"
      translate="no"
    >
      <APhotoSection
        :avatar="avatar"
        @update="updateAvatar($event)"
      ></APhotoSection>

      <BInfoSection
        :data="data"
        @update="updateData($event)"
      ></BInfoSection>
    </div>

    <ListLoader
      :loading="loading"
      :errorMessage="errorMessage"
      @try="getUserInfo()"
    ></ListLoader>
  </PageLayout>
</template>
