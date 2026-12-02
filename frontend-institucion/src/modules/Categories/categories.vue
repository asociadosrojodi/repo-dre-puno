<template>
  <PageLayout
    :border="false"
    translate="no"
  >
    <template #title>
      Categorías
      <label class="text-sm font-normal text-zinc-600"
        >({{ list.length }} registros)</label
      >
    </template>
    <template #actions>
      <Button @click.stop="openModal()"> Agregar </Button>
    </template>

    <div>
      <div v-if="!isLoading">
        <div
          class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
          translate="no"
        >
          <div
            v-for="({ category, show }, index) in list"
            :key="index"
            class="category-card mb-4 flex flex-row"
          >
            <div class="ml-4 flex flex-1 flex-col">
              <div class="text-2xl font-semibold">
                {{ category.name }}
              </div>
            </div>
            <div class="relative ml-24 mt-4">
              <Dropdown
                class="absolute right-0 top-0 inline-flex"
                :from-right="true"
                @change="handleDrodDownChange(index, $event)"
                :show="show"
              >
                <template #trigger
                  ><Button
                    class="aspect-square rounded-full bg-white hover:bg-slate-300"
                    ><i class="bi bi-three-dots text-black"></i
                  ></Button>
                </template>
                <DropdownContent>
                  <DropdownOption
                    @click="openModal(category.id, category.name)"
                    description="Editar"
                    icon="pencil"
                  ></DropdownOption>
                  <DropdownOption
                    @click="deleteCategory(category.id)"
                    description="Eliminar"
                    icon="trash"
                  ></DropdownOption>
                </DropdownContent>
              </Dropdown>
            </div>
          </div>
        </div>
        <Pagination3
          class="mb-8 mt-8"
          :length="Math.ceil(total / pageSize)"
          :index="page"
          @selected="fetchPage($event)"
        ></Pagination3>
      </div>

      <div :class="isLoading ? 'flex h-[90vh] w-[100%]' : 'hidden'">
        <div class="mx-auto my-auto">
          <ListLoader
            :loading="isLoading"
            :errorMessage="errorMessage"
            @try="getlist()"
          ></ListLoader>
        </div>
      </div>
    </div>
  </PageLayout>

  <ModalBasic
    :loading="modalLoading"
    :open="modalOpen"
    title="Agregar categoría"
    :size="2"
    @close-modal="closeModal2()"
  >
    <div class="mx-4 my-4">
      <ire-form :controller="categoryForm"></ire-form>

      <div class="mt-2 flex">
        <Button @click.stop="saveButton()"> Guardar </Button>
      </div>
    </div>
  </ModalBasic>
</template>
<script setup lang="ts">
  import ModalBasic from '@/common/ui/components/ModalBasic.vue'
  import { FormBuilder } from '../../common/ire-forms'
  import { ref, onMounted } from 'vue'
  import { CategoryDTO } from './models'
  import domain from './domain'
  import Button from '@/common/ui/components/Button.vue'
  import router from '@/router'
  import Dropdown from '@/common/ui/components/dropdown/Dropdown.vue'
  import DropdownContent from '@/common/ui/components/dropdown/DropdownContent.vue'
  import DropdownOption from '@/common/ui/components/dropdown/DropdownOption.vue'
  import ListLoader from '@/common/ui/components/ListLoader.vue'
  import { toastError, toastSuccess } from '@/common/ui/services/toast.service'
  import { modalConfirmation } from '@/common/ui/services/modal.service'
  import Pagination3 from '@/common/ui/components/Pagination3.vue'
  import PageLayout from '@/common/ui/components/layout/PageLayout.vue'

  const modalOpen = ref(false)
  const list = ref<{ show: boolean; category: CategoryDTO }[]>([])
  const actualIndex = ref<number | undefined>(undefined)
  const isUpdate = ref<boolean>(false)
  const localUrl = ref<string | ArrayBuffer | null>('')
  const myModalType = ref<string>('')
  const currentForm = ref<number>()
  const modalLoading = ref<boolean>(false)
  const categoryForm = FormBuilder.build({
    fields: {
      category: FormBuilder.textInput({
        label: 'Ingrese una categoría',
      }),
    },
  })

  const page = ref<number>(0)
  const total = ref<number>(2)
  const pageSize = ref<number>(4)

  const isLoading = ref<boolean>(true)
  const errorMessage = ref<string | undefined>(undefined)

  const deleteCategory = async (id: number) => {
    const flag = await modalConfirmation({
      title: 'Eliminar categoría',
      content: 'Esta accion es irreversible',
      type: 'warning',
    })
    if (!flag) return
    domain
      .deleteCategory(id)
      .then(() => {
        toastSuccess('Se eliminó correctamente la categoría')
        getlist()
      })
      .catch((error) => {
        toastError(error.message)
      })
    getlist()
  }

  const editCategory = () => {
    modalLoading.value = true
    domain
      .updateCategory(currentForm.value!, categoryForm.get('category')!.value)
      .then((result) => {
        toastSuccess('Se ha editado correctamente la categoría')
        getlist()
        closeModal2()
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally(() => {
        modalLoading.value = false
      })
  }

  const saveCategory = () => {
    modalLoading.value = true
    domain
      .addCategory({ name: categoryForm.get('category')!.value })
      .then((result) => {
        categoryForm.get('category')!.clean()
        toastSuccess('Se agregó la categoría correctamente')
        getlist()
        closeModal2()
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally(() => {
        modalLoading.value = false
      })
  }

  const setEditModal = (categoryId: number, name: string) => {
    categoryForm.get('category')!.setValue(name)
    currentForm.value = categoryId
  }

  const handleDrodDownChange = (index: number, state: boolean) => {
    list.value?.splice(index, 1, {
      ...list.value![index],
      show: state,
    })
  }
  const saveButton = () => {
    switch (myModalType.value) {
      case 'save':
        saveCategory()
        break

      case 'edit':
        editCategory()
        break
    }
    categoryForm.clean()
  }

  const fetchPage = (index: number) => {
    router.push({
      name: 'categorys',
      query: {
        page: index,
      },
    })
    page.value = index
    getlist()
  }

  const getlist = () => {
    isLoading.value = true
    domain
      .getList(page.value)
      .then((result) => {
        page.value = result.data.page
        total.value = result.data.total
        pageSize.value = result.data.pageSize
        list.value = result.data.categories.map((value) => {
          return { show: false, category: value }
        })
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally(() => {
        isLoading.value = false
      })
  }

  const openModal = (id?: number, name?: string) => {
    modalOpen.value = true
    myModalType.value = 'save'

    if (id != undefined && name != undefined) {
      setEditModal(id, name)
      myModalType.value = 'edit'
    }
  }

  const closeModal2 = () => {
    actualIndex.value = undefined
    modalOpen.value = false
    isUpdate.value = false
    localUrl.value = ''
    myModalType.value = ''
    currentForm.value = -1
    categoryForm.clean()
  }

  onMounted(() => {
    getlist()
  })
</script>
<style>
  .category-card {
    background-color: white;
    padding: 20px;
  }
</style>
