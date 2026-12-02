<script setup lang="ts">
  import { onMounted, onUpdated, ref } from 'vue'
  import { UserListDtoUser } from '../../models'
  import PageLayout from '@/common/ui/components/layout/PageLayout.vue'
  import Button from '@/common/ui/components/Button.vue'
  import domain from '../../domain'
  import ListLoader from '@/common/ui/components/ListLoader.vue'
  import CreateUser from '../../modals/CreateUser.vue'
  import router from '@/router'
  import Pagination3 from '@/common/ui/components/Pagination3.vue'
  import UserItem from './UserItem.vue'
  import InputSearch from '@/common/ui/components/InputSearch.vue'
  import { toastError } from '@/common/ui/services/toast.service'
  import ChangeUserRoles from '../../modals/ChangeUserRoles.vue'
  import ChangeUserPassword from '../../modals/ChangeUserPassword.vue'
  import DeleteUser from '../../modals/DeleteUser.vue'

  const errorMessage = ref<string>()
  const openCreateModal = ref(false)
  const openRolesConfigModal = ref(false)
  const openPasswordUpdateModal = ref(false)
  const openDeleteUserModal = ref(false)

  const isLoading = ref<boolean>(true)
  const search = ref<string>('')
  const page = ref<number>(0)
  const pageSize = ref<number>(0)
  const total = ref<number>(0)
  const user = ref<UserListDtoUser>()
  const users = ref<
    {
      user: UserListDtoUser
      showOptions: boolean
    }[]
  >()

  const getUsers = () => {
    isLoading.value = true
    domain
      .listUsers(page.value, search.value)
      .then(({ data }) => {
        page.value = data.page
        pageSize.value = data.pageSize
        total.value = data.total
        users.value = data.users.map((item) => ({
          user: item,
          showOptions: false,
        }))
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally(() => {
        isLoading.value = false
      })
  }

  const setSearch = async (val: string) => {
    search.value = val
    page.value = 0
    getUsers()
  }

  const changePage = (index: number) => {
    page.value = index
    getUsers()
  }

  const show = (index: number, state: boolean) => {
    users.value!.splice(index, 1, {
      user: users.value![index].user,
      showOptions: state,
    })
  }

  const manageUser = (index: number) => {
    show(index, false)
    const userId = users.value![index].user.id
    router.push({
      name: 'ManageUser',
      params: { id: userId },
    })
  }

  const editUser = (index: number) => {
    show(index, false)
    user.value = users.value![index].user
    openRolesConfigModal.value = true
  }

  const changePasswordUser = (index: number) => {
    show(index, false)
    user.value = users.value![index].user
    openPasswordUpdateModal.value = true
  }

  const deleteUser = (index: number) => {
    show(index, false)
    user.value = users.value![index].user
    openDeleteUserModal.value = true
  }

  const changeStatusUser = (index: number) => {
    show(index, false)
    const user = users.value![index].user
    domain
      .updateUserStatus(user.id!, !user.isActive)
      .catch((error) => {
        toastError(error.message)
      })
      .finally(() => {
        getUsers()
      })
  }

  onMounted(() => {
    page.value = 0
    getUsers()
  })

  onUpdated(() => {
    console.log('Renderizado completado')
  })
</script>

<template>
  <PageLayout :border="false">
    <template #title> Administradores </template>

    <template #actions>
      <Button @click="openCreateModal = true"> Agregar </Button>
    </template>

    <div>
      <InputSearch
        :input="search"
        :total="total"
        @change="setSearch($event)"
      />
    </div>

    <div class="items-end pt-2 text-center text-slate-400">
      ¡Si deseas configurar tu usuario puedes hacerlo desde tu perfil!
    </div>

    <div class="p-5">
      <div v-if="!isLoading">
        <div>
          <UserItem
            v-for="({ user, showOptions }, index) in users"
            :key="index"
            :user="user"
            :showOptions="showOptions"
            @dropdownChange="show(index, $event)"
            @manageUser="manageUser(index)"
            @edit="editUser(index)"
            @changePassword="changePasswordUser(index)"
            @delete="deleteUser(index)"
            @changeStatus="changeStatusUser(index)"
          ></UserItem>
        </div>

        <div
          v-if="total > pageSize"
          class="p-2"
        >
          <Pagination3
            :index="page"
            :length="Math.ceil(total / pageSize)"
            @selected="changePage($event)"
          ></Pagination3>
        </div>

        <div
          v-if="users && users.length === 0"
          class="m-8 text-center text-slate-500"
        >
          {{ search ? 'No hay resultados' : 'Aún no existen administradores' }}
        </div>
      </div>

      <div :class="isLoading ? 'flex h-[90vh] w-[100%]' : 'hidden'">
        <div class="my-auto mx-auto">
          <ListLoader
            :loading="isLoading"
            :error-message="errorMessage"
            @try="getUsers()"
          ></ListLoader>
        </div>
      </div>
    </div>

    <ChangeUserRoles
      :user="user"
      :show="openRolesConfigModal"
      @close="openRolesConfigModal = false"
      @update="getUsers()"
      :persistent="true"
    ></ChangeUserRoles>

    <ChangeUserPassword
      :user-id="user?.id"
      :show="openPasswordUpdateModal"
      @close="openPasswordUpdateModal = false"
      @update="getUsers()"
      :persistent="true"
    ></ChangeUserPassword>

    <DeleteUser
      :user="user"
      :show="openDeleteUserModal"
      @close="openDeleteUserModal = false"
      @update="getUsers()"
      :persistent="true"
    ></DeleteUser>

    <CreateUser
      :show="openCreateModal"
      @close="openCreateModal = false"
      @update="getUsers()"
      :persistent="true"
    ></CreateUser>
  </PageLayout>
</template>
