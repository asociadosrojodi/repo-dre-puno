<template>
  <PageLayout
    :border="false"
    translate="no"
  >
    <template #title>
      Accesos directos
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
            v-for="({ shortcut, show }, index) in list"
            :key="index"
            class="shortcuts-card mb-4 flex flex-row"
          >
            <div class="ml-4 flex flex-1 flex-col">
              <div class="text-2xl font-semibold">
                {{ shortcut.name }}
              </div>

              <a
                :href="shortcut.url"
                target="_blank"
                class="mt-1 flex items-center text-sm text-blue-600 hover:text-blue-800"
              >
                <i class="bi bi-box-arrow-up-right mr-1"></i>
                <span class="truncate">{{ shortcut.url }}</span>
              </a>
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
                    @click="openModal(shortcut.id, shortcut.name, shortcut.url)"
                    description="Editar"
                    icon="pencil"
                  ></DropdownOption>
                  <DropdownOption
                    @click="deleteRow(shortcut.id)"
                    description="Eliminar"
                    icon="trash"
                  ></DropdownOption>
                </DropdownContent>
              </Dropdown>
            </div>
          </div>
        </div>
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
    title="Guardar Acceso directo"
    :size="2"
    @close-modal="closeModal2()"
  >
    <div class="mx-4 my-4">
      <ire-form :controller="shortcutForm"></ire-form>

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
  import domain from './domain'
  import Button from '@/common/ui/components/Button.vue'
  import Dropdown from '@/common/ui/components/dropdown/Dropdown.vue'
  import DropdownContent from '@/common/ui/components/dropdown/DropdownContent.vue'
  import DropdownOption from '@/common/ui/components/dropdown/DropdownOption.vue'
  import ListLoader from '@/common/ui/components/ListLoader.vue'
  import { toastError, toastSuccess } from '@/common/ui/services/toast.service'
  import { modalConfirmation } from '@/common/ui/services/modal.service'
  import PageLayout from '@/common/ui/components/layout/PageLayout.vue'
  import { ShortcutsDTO } from './models'

  const modalOpen = ref(false)
  const list = ref<{ show: boolean; shortcut: ShortcutsDTO }[]>([])
  const actualIndex = ref<number | undefined>(undefined)
  const isUpdate = ref<boolean>(false)
  const localUrl = ref<string | ArrayBuffer | null>('')
  const myModalType = ref<string>('')
  const currentForm = ref<number>()
  const modalLoading = ref<boolean>(false)
  const shortcutForm = FormBuilder.build({
    fields: {
      name: FormBuilder.textInput({
        label: 'Ingrese un nombre',
      }),
      url: FormBuilder.textInput({
        label: 'Ingrese una URL',
      }),
    },
  })

  const isLoading = ref<boolean>(true)
  const errorMessage = ref<string | undefined>(undefined)

  const deleteRow = async (id: number) => {
    const flag = await modalConfirmation({
      title: 'Eliminar acceso directo',
      content: 'Esta accion es irreversible',
      type: 'warning',
    })
    if (!flag) return
    domain
      .delete(id)
      .then(() => {
        toastSuccess('Se eliminó correctamente el acceso directo')
        getlist()
      })
      .catch((error) => {
        toastError(error.message)
      })
    getlist()
  }

  const editRow = () => {
    modalLoading.value = true
    const data = {
      id: currentForm.value!,
      name: shortcutForm.get('name')!.value,
      url: shortcutForm.get('url')!.value,
    }
    domain
      .update(currentForm.value!, data)
      .then((result) => {
        toastSuccess('Se ha editado correctamente el acceso directo')
        getlist()
        closeModal2()
      })
      .catch((error) => {
        toastError(error.message)
        setEditModal(data.id, data.name, data.url)
      })
      .finally(() => {
        modalLoading.value = false
      })
  }

  const saveRow = () => {
    modalLoading.value = true
    const data = {
      name: shortcutForm.get('name')!.value,
      url: shortcutForm.get('url')!.value,
      id: 0,
    }
    domain
      .add(data)
      .then((result) => {
        shortcutForm.get('name')!.clean()
        shortcutForm.get('url')!.clean()
        toastSuccess('Se agregó el acceso directo correctamente')
        getlist()
        closeModal2()
      })
      .catch((error) => {
        toastError(error.message)
        setEditModal(data.id, data.name, data.url)
      })
      .finally(() => {
        modalLoading.value = false
      })
  }

  const setEditModal = (id: number, name: string, url: string) => {
    shortcutForm.get('name')!.setValue(name)
    shortcutForm.get('url')!.setValue(url)
    currentForm.value = id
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
        saveRow()
        break

      case 'edit':
        editRow()
        break
    }
    shortcutForm.clean()
  }

  const getlist = () => {
    isLoading.value = true
    domain
      .getList()
      .then((result) => {
        console.log('result', result)
        list.value = result.data.shortcuts.map((value) => {
          return { show: false, shortcut: value }
        })
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally(() => {
        isLoading.value = false
      })
  }

  const openModal = (id?: number, name?: string, url?: string) => {
    modalOpen.value = true
    myModalType.value = 'save'

    if (id != undefined && name != undefined && url != undefined) {
      setEditModal(id, name, url)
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
    shortcutForm.clean()
  }

  onMounted(() => {
    getlist()
  })
</script>
<style>
  .shortcuts-card {
    background-color: white;
    padding: 20px;
  }
</style>
