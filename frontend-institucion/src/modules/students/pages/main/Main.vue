<script setup lang="ts">
  import { onMounted, onUpdated, ref, watch } from 'vue'
  import { FormBuilder } from '@/common/ire-forms'
  import { UserListDtoUser, ImportResponse } from '../../models'
  import PageLayout from '@/common/ui/components/layout/PageLayout.vue'
  import Button from '@/common/ui/components/Button.vue'
  import domain from '../../domain'
  import ListLoader from '@/common/ui/components/ListLoader.vue'
  import CreateUser from '../../modals/CreateUser.vue'
  import ImportStudent from '../../modals/ImportStudent.vue'
  import ImportedStudent from '../../modals/ImportedStudent.vue'
  import router from '@/router'
  import Pagination3 from '@/common/ui/components/Pagination3.vue'
  import UserItem from './UserItem.vue'
  import categoryDomain from '../../../book/domain'
  import InputSearch from '@/common/ui/components/InputSearch.vue'
  import { toastError, toastSuccess } from '@/common/ui/services/toast.service'
  import { modalConfirmation } from '@/common/ui/services/modal.service'
  import UpdateUser from '../../modals/UpdateUser.vue'
  import ChangeUserPassword from '../../modals/ChangeUserPassword.vue'
  import DeleteUser from '../../modals/DeleteUser.vue'
import MasiveDrop from '../../modals/MasiveDrop.vue'

  const errorMessage = ref<string>()
  const openCreateModal = ref(false)
  const openUpdateModal = ref(false)
  const openMasiveDropModal = ref(false)
  const openPasswordUpdateModal = ref(false)
  const openDeleteUserModal = ref(false)

  const openImportModal = ref(false)
  const openImportedModal = ref(false)
  const importedResponse = ref<ImportResponse>()

  const showInputs = ref(false)
  const selectedStudents = ref<number[]>([])

  const isLoading = ref<boolean>(true)
  const career = ref<number>(0)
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

  const getSelect = () => {
    categoryDomain
      .getSelectOptions()
      .then((response) => {
        const data: any = response.data
        data.careers.splice(0, 0, {
          name: 'Todas las carreras/programas',
          id: 0,
        })
        form.fields.select.updateOptions({
          options: data.careers.map((item: any) => ({
            label: item.name,
            value: item.id,
          })),
          index: 0,
        })
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally()
  }

  const getUsers = () => {
    isLoading.value = true
    domain
      .listUsers(page.value, search.value, career.value)
      .then(({ data }) => {
        page.value = data.page
        pageSize.value = data.pageSize
        total.value = data.total
        users.value = data.rows.map((item) => ({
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

  const form = FormBuilder.build2({
    fields: {
      select: {
        controlType: 'select',
        required: false,
        options: [],
        onValueChange: (value) => {
          if (value !== null) {
            career.value = value
            page.value = 0
          }
        },
      },
    },
  })

  const setSearch = (val: string) => {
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
      name: 'ManageStudent',
      params: { id: userId },
    })
  }

  const editUser = (index: number) => {
    show(index, false)
    user.value = users.value![index].user
    openUpdateModal.value = true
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
    user.value = users.value![index].user
    domain
      .updateUserStatus(user.value.id!, !user.value.isActive)
      .catch((error) => {
        toastError(error.message)
      })
      .finally(() => {
        getUsers()
      })
  }

  const onImported = (result: ImportResponse) => {
    openImportModal.value = false
    importedResponse.value = result
    openImportedModal.value = true
    getUsers()
  }

  const showAllInputs = () => {
    showInputs.value = !showInputs.value
  }

  const selectedStudent = (id: any, checked: boolean) => {
    if (checked) {
      selectedStudents.value.push(id)
    } else {
      selectedStudents.value = selectedStudents.value.filter(
        (element) => element != id
      )
    }
  }

  const selectRows = () => {
    for (const selectedStudent of selectedStudents.value) {
      checkedInput(selectedStudent)
    }
  }

  const checkedInput = (id: number) => {
    const keyOf = '.myCheckbox' + id
    const check = document.querySelector(keyOf) as HTMLInputElement
    if (check) check.checked = true
  }
  const massiveDelete= async (studentDNIs: string[]) => {
     const flag = await modalConfirmation({
       title: '¿Está seguro?',
       content: 'Esta acción es irreversible',
       type: 'warning',
     })

     if (!flag) return
     const studentIds= users.value?.filter((user) => studentDNIs.includes(user.user.dni)).map((user) => user.user.id!)|| []
     if(studentIds?.length!>0){
      domain
        .deleteStudents(studentIds)
        .then(() => {
          toastSuccess('¡Se eliminaron exitosamente los lectores!')
          showInputs.value = false
          selectedStudents.value = []
          getUsers()
        })
        .catch((error) => {
          toastError(error.message)
        })
        .finally(() => {
          openMasiveDropModal.value = false
        })
     }
      
  }
  const deleteStudents = async () => {
    const flag = await modalConfirmation({
      title: '¿Está seguro?',
      content: 'Esta acción es irreversible',
      type: 'warning',
    })

    if (!flag) return

    domain
      .deleteStudents(selectedStudents.value)
      .then(() => {
        toastSuccess('¡Se eliminaron exitosamente los lectores!')
        showInputs.value = false
        selectedStudents.value = []
        getUsers()
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally()
  }

  watch(career, () => {
    getUsers()
  })

  onMounted(async () => {
    page.value = 0
    getSelect()
    getUsers()
  })

  onUpdated(() => {
    console.log('Renderizado completado')
    selectRows()
  })
</script>

<template>
  <PageLayout :border="false">
    <template #title> Lectores </template>

    <template #actions>
      <div class="flex flex-row space-x-4">
        <Button @click="openCreateModal = true"> Agregar </Button>
        <Button @click="openImportModal = true"> Importar </Button>
        <Button @click="openMasiveDropModal = true"> Baja Masiva </Button>
        <Button
          v-if="selectedStudents.length === 0"
          @click="showAllInputs()"
        >
          {{ showInputs ? 'Ocultar' : 'Seleccionar' }}
        </Button>
        <Button
          v-if="selectedStudents.length > 0"
          @click="deleteStudents()"
        >
          Eliminar {{ selectedStudents.length }}
        </Button>
      </div>
    </template>

    <div class="flex flex-row space-x-4">
      <div class="w-1/4">
        <ire-form :controller="form"></ire-form>
      </div>
      <div class="w-3/4">
        <InputSearch
          :input="search"
          :total="total"
          @change="setSearch($event)"
        />
      </div>
    </div>

    <div class="p-5">
      <div
        v-if="!isLoading"
        translate="no"
      >
        <div>
          <UserItem
            v-for="({ user, showOptions }, index) in users"
            :key="index"
            :user="user"
            :showOptions="showOptions"
            :showInputs="showInputs"
            @dropdownChange="show(index, $event)"
            @manageUser="manageUser(index)"
            @checkRow="selectedStudent(user!.id, $event)"
            @edit="editUser(index)"
            @changePassword="changePasswordUser(index)"
            @delete="deleteUser(index)"
            @changeStatus="changeStatusUser(index)"
            translate="no"
          >
          </UserItem>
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
          v-if="total === 0"
          class="m-8 text-center text-slate-500"
        >
          {{ search ? 'No hay resultados' : 'Aún no existen lectores' }}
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

    <UpdateUser
      :user="user"
      :show="openUpdateModal"
      @close="openUpdateModal = false"
      @update="getUsers()"
      :persistent="true"
    ></UpdateUser>

    <ChangeUserPassword
      :user="user"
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

    <MasiveDrop
      :show="openMasiveDropModal"
      @close="openMasiveDropModal = false"
      @update="getUsers()"
      @delete="massiveDelete($event.map(item => item.toString()))"
      :persistent="true"
    >

    </MasiveDrop>

    <ImportStudent
      :show="openImportModal"
      @close="openImportModal = false"
      @update="getUsers()"
      @imported="onImported($event)"
      :persistent="true"
    ></ImportStudent>

    <ImportedStudent
      :show="openImportedModal"
      @close="openImportedModal = false"
      :info="importedResponse!"
      :persistent="true"
    ></ImportedStudent>
  </PageLayout>
</template>
