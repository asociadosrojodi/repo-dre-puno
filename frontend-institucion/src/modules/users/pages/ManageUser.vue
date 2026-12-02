<script setup lang="ts">
  import Button from '@/common/ui/components/Button.vue'
  import PageLayout from '@/common/ui/components/layout/PageLayout.vue'
  import SlimLayout from '@/common/ui/components/layout/SlimLayout.vue'
  import ListLoader from '@/common/ui/components/ListLoader.vue'
  import SimpleAvatar from '@/common/ui/components/SimpleAvatar.vue'
  import { toastError } from '@/common/ui/services/toast.service'
  import router from '@/router'
  import { computed, ref } from '@vue/reactivity'
  import { onMounted } from 'vue'
  import FormSwitch from '../components/FormSwitch.vue'
  import domain from '../domain'
  import ChangeUserPassword from '../modals/ChangeUserPassword.vue'
  import ChangeUserRoles from '../modals/ChangeUserRoles.vue'
  import DeleteUser from '../modals/DeleteUser.vue'

  const user = ref()
  const errorMessage = ref<string>()

  const fetch = () => {
    const idParam = router.currentRoute.value.params['id']
    if (typeof idParam !== 'string') {
      router.push({ name: 'Users' })
      return
    }
    const id = parseInt(idParam)
    if (isNaN(id)) {
      router.push({ name: 'Users' })
      return
    }

    user.value = undefined
    errorMessage.value = undefined
    domain
      .getUser(parseInt(idParam))
      .then(({ data }) => {
        user.value = data
        userStatus.value = data.isActive
      })
      .catch((error) => {
        errorMessage.value = error.message
      })
  }

  const userStatus = ref(false)
  const userStatusLoading = ref(false)
  const changeUserStatus = () => {
    userStatusLoading.value = true
    userStatus.value = !userStatus.value
    domain
      .updateUserStatus(user.value!.id!, userStatus.value)
      .then(({ data }) => {
        userStatus.value = data.isActive
      })
      .catch((error) => {
        toastError(error.message)
        userStatus.value = !userStatus.value
      })
      .finally(() => (userStatusLoading.value = false))
  }

  const openRolesConfigModal = ref(false)
  const openPasswordUpdateModal = ref(false)
  const openDeleteUserModal = ref(false)

  onMounted(() => {
    fetch()
  })
</script>
<template>
  <PageLayout translate="no">
    <template #title> Administrar usuario </template>

    <ListLoader
      :loading="user == undefined"
      :error-message="errorMessage"
    ></ListLoader>
    <SlimLayout v-if="user">
      <div class="flex flex-wrap items-center justify-center gap-8">
        <div class="flex flex-col items-center px-4 text-center">
          <SimpleAvatar
            :name="user.name"
            class="w-3/4"
          ></SimpleAvatar>
          <div class="mt-4 text-2xl font-light">{{ user.name }}</div>
          <div
            v-if="!userStatus && !userStatusLoading"
            class="cursor-default text-sm font-medium text-red-500"
          >
            inactivo
          </div>
          <div class="text-sm text-slate-600">{{ user.email }}</div>
          <div class="text-sm">{{ user.mainRole }}</div>
        </div>
        <div
          class="flex flex-grow flex-col rounded-sm border border-slate-200 bg-white px-5 shadow-lg"
        >
          <div class="config__item">
            <div>Activar / desactivar cuenta</div>
            <FormSwitch
              :value="userStatus"
              :disabled="userStatusLoading"
              @toggle="changeUserStatus"
            ></FormSwitch>
          </div>
          <div class="config__item">
            <div>Roles</div>
            <Button @click="openRolesConfigModal = true">Cambiar</Button>
          </div>
          <div class="config__item">
            <div>Contraseña</div>
            <Button @click="openPasswordUpdateModal = true">Cambiar</Button>
          </div>
          <div class="config__item">
            <div>Cuenta</div>
            <Button
              class="bg-red-500"
              @click="openDeleteUserModal = true"
            >
              Eliminar
            </Button>
          </div>
        </div>
      </div>

      <ChangeUserRoles
        :user="user"
        :show="openRolesConfigModal"
        @close="openRolesConfigModal = false"
        :persistent="true"
      ></ChangeUserRoles>

      <ChangeUserPassword
        :user="user"
        :show="openPasswordUpdateModal"
        @close="openPasswordUpdateModal = false"
        :persistent="true"
      ></ChangeUserPassword>

      <DeleteUser
        :user="user"
        :show="openDeleteUserModal"
        @close="openDeleteUserModal = false"
        :persistent="true"
      ></DeleteUser>
    </SlimLayout>
  </PageLayout>
</template>

<style>
  .config__item {
    @apply flex items-center justify-between border-b py-4;
  }

  .config__item:nth-child(0) {
    @apply mr-4;
  }
</style>
