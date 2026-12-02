<script setup lang="ts">
  import PageLayout from '@/common/ui/components/layout/PageLayout.vue'
  import { onMounted, ref } from 'vue'
  import SlimLayout from '@/common/ui/components/layout/SlimLayout.vue'
  import APhotoSection from './sections/APhotoSection.vue'
  import BInfoSection from './sections/BInfoSection.vue'
  import repository from '../repository'
  import ListLoader from '@/common/ui/components/ListLoader.vue'
  import { UserInfoResponse } from '../models'
  import store from '@/common/store'
  import { User } from '@/common/store/models'
  import CPasswordSection from './sections/CPasswordSection.vue'
  import DropdownCard from './common/DropdownCard.vue'

  // Refs
  const loading = ref(true)
  const errorMessage = ref<string>()
  const data = ref<UserInfoResponse>()
  const avatar = ref<string>()

  // Fetch methods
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
    // Save locally
    const user = store.getters['getUser'] as User
    user.name = result.name
    user.email = result.email
    user.avatar = result.profileAvatar
    store.commit('setUser', user)

    // Update ref
    data.value = result
    avatar.value = result.profileAvatar ?? undefined
  }

  const updateAvatar = (newAvatar: string) => {
    // Save locally
    const user = store.getters['getUser'] as User
    user.avatar = newAvatar
    store.commit('setUser', user)

    // Update ref
    avatar.value = newAvatar
  }

  onMounted(() => {
    getUserInfo()
  })
</script>
<template>
  <PageLayout
    :border="false"
    translate="no"
  >
    <template #title> <div class="font-dm-sans">👤 Mi perfil</div> </template>
    <ListLoader
      :loading="loading"
      :errorMessage="errorMessage"
      @try="getUserInfo()"
    ></ListLoader>

    <!-- <SlimLayout :style="{ display: !data ? 'none' : undefined }"> -->
    <SlimLayout v-if="data">
      <APhotoSection
        :avatar="avatar"
        @update="updateAvatar($event)"
      ></APhotoSection>
      <div class="mt-8"></div>
      <DropdownCard title="Informacion de usuario">
        <template #content>
          <BInfoSection
            :data="data"
            @update="updateData($event)"
          ></BInfoSection>
        </template>
      </DropdownCard>
      <div class="my-4"></div>
      <DropdownCard title="Contraseña">
        <template #content>
          <CPasswordSection></CPasswordSection>
        </template>
      </DropdownCard>
    </SlimLayout>
  </PageLayout>
</template>
