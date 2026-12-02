<template>
  <PageLayout
    :border="false"
    translate="no"
  >
    <template #title>
      Carreras/Programas
      <label class="text-sm font-normal text-zinc-600"
        >({{ allCareers.length }} registros)</label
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
            v-for="({ career, show }, index) in allCareers"
            :key="index"
            class="card-career mb-4 flex flex-row"
          >
            <div class="ml-4 flex flex-1 flex-col">
              <div class="text-2xl font-semibold">
                {{ career.name }}
              </div>
              <div>
                <label class="font-bold">{{ career.countBooks }}</label> libros
                asignados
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
                    @click="openModal(career.id, career.name)"
                    description="Editar"
                    icon="pencil"
                  ></DropdownOption>
                  <DropdownOption
                    @click="deleteCareer(career.id)"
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
            @try="getAllCareers()"
          ></ListLoader>
        </div>
      </div>
    </div>
  </PageLayout>

  <ModalBasic
    :loading="modalLoading"
    :open="modalOpen"
    title="Agregar carrera/programa"
    :size="2"
    @close-modal="closeModal2()"
  >
    <div class="mx-4 my-4">
      <ire-form :controller="careerForm"></ire-form>

      <div class="mt-2 flex">
        <Button @click.stop="saveButton()"> Guardar </Button>
      </div>
    </div>
  </ModalBasic>
</template>
<script setup lang="ts">
  import ModalBasic from '@/common/ui/components/ModalBasic.vue'
  import { FormBuilder, Select } from '../../common/ire-forms'
  import { ref, onMounted } from 'vue'
  import { CareerDTO } from './models'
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
  const modalOpenDialog = ref<boolean>()
  const modalMessage = ref<string>()
  const modalType = ref<number>(1)
  const allCareers = ref<{ show: boolean; career: CareerDTO }[]>([])
  const actualIndex = ref<number | undefined>(undefined)
  const isUpdate = ref<boolean>(false)
  const localUrl = ref<string | ArrayBuffer | null>('')
  const myModalType = ref<string>('')
  const actualCareer = ref<number>()
  const modalLoading = ref<boolean>(false)
  const careerForm = FormBuilder.build({
    fields: {
      career: FormBuilder.textInput({
        label: 'Ingrese una carrera',
      }),
    },
  })

  const page = ref<number>(0)
  const total = ref<number>(2)
  const pageSize = ref<number>(4)

  const isLoading = ref<boolean>(true)
  const errorMessage = ref<string | undefined>(undefined)

  const deleteCareer = async (careerId: number) => {
    const flag = await modalConfirmation({
      title: 'Eliminar carrera',
      content: 'Esta accion es irreversible',
      type: 'warning',
    })

    if (!flag) return
    domain
      .deleteCareer(careerId)
      .then(() => {
        toastSuccess('Se eliminó correctamente la carrera')
        getAllCareers()
      })
      .catch((error) => {
        toastError(error.message)
      })

    getAllCareers()
  }

  const editCareer = () => {
    modalLoading.value = true
    domain
      .updateCareer(actualCareer.value!, careerForm.get('career')!.value)
      .then((result) => {
        toastSuccess('Se ha editado correctamente la carrera')
        getAllCareers()
        closeModal2()
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally(() => {
        modalLoading.value = false
      })
  }

  const setEditModal = (careerId: number, name: string) => {
    careerForm.get('career')!.setValue(name)
    actualCareer.value = careerId
  }

  const handleDrodDownChange = (index: number, state: boolean) => {
    allCareers.value?.splice(index, 1, {
      ...allCareers.value![index],
      show: state,
    })
  }

  const goTo = (url: string) => {
    router.push(url)
  }

  const saveButton = () => {
    switch (myModalType.value) {
      case 'save':
        saveCareer()
        break

      case 'edit':
        editCareer()
        break
    }
    careerForm.clean()
  }

  const saveCareer = () => {
    modalLoading.value = true
    domain
      .addCareer({ name: careerForm.get('career')!.value })
      .then((result) => {
        careerForm.get('career')!.clean()
        toastSuccess('Se agregó la carrera correctamente')
        getAllCareers()
        closeModal2()
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally(() => {
        modalLoading.value = false
      })
  }

  const fetchPage = (index: number) => {
    router.push({
      name: 'Careers',
      query: {
        page: index,
      },
    })
    page.value = index
    getAllCareers()
  }

  const getAllCareers = () => {
    isLoading.value = true
    domain
      .getAllInstitutions(page.value)
      .then((result) => {
        page.value = result.data.page
        total.value = result.data.total
        pageSize.value = result.data.pageSize
        allCareers.value = result.data.careers.map((value) => {
          return { show: false, career: value }
        })
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally(() => {
        isLoading.value = false
      })
  }

  const openDialogModal = (message: string, type: number) => {
    modalMessage.value = message
    modalOpenDialog.value = true
    modalType.value = type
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
    actualCareer.value = -1
    careerForm.clean()
  }

  onMounted(() => {
    getAllCareers()
  })
</script>
<style>
  .card-career {
    background-color: white;
    padding: 20px;
  }
</style>
