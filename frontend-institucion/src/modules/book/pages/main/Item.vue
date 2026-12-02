<script setup lang="ts">
  import { CompleteBook } from '../../models'
  import { getStorageUrl } from '@/common/services/environment'
  import Dropdown from '@/common/ui/components/dropdown/Dropdown.vue'
  import Button from '@/common/ui/components/Button.vue'
  import DropdownContent from '@/common/ui/components/dropdown/DropdownContent.vue'
  import DropdownOption from '@/common/ui/components/dropdown/DropdownOption.vue'
  import FormSwitch from '@/modules/users/components/FormSwitch.vue'

  const props = defineProps<{
    show: boolean
    book: CompleteBook
  }>()

  const emit = defineEmits<{
    (e: 'dropDownChange', state: boolean): void
    (e: 'preview'): void
    (e: 'edit'): void
    (e: 'delete'): void
    (e: 'editions'): void
    (e: 'toggleDownloadable'): void
    (e: 'download'): void
  }>()
</script>

<template>
  <div
    class="flex flex-col overflow-hidden rounded-sm border border-slate-200 bg-white shadow-lg"
  >
    <!-- Image -->
    <div class="relative">
      <img
        v-if="book.editions[0] != undefined && book.editions[0].front !== null"
        class="aspect-[2.8/4] object-cover shadow-md rounded-t-lg"
        :src="getStorageUrl(book.editions[0].front)!"
        :alt="book.title"
      />

      <div
        v-else
        class="flex aspect-[3/4] items-center justify-center"
      >
        <i class="bi bi-book text-[6rem] text-indigo-500"></i>
      </div>

      <div class="absolute top-0 right-0 mt-4 mr-4">
        <Dropdown
          class="absolute top-0 right-0 inline-flex"
          :from-right="true"
          @change="emit('dropDownChange', $event)"
          :show="show"
        >
          <template #trigger>
            <Button
              :outline="true"
              class="aspect-square rounded-full bg-white hover:bg-slate-200 active:bg-slate-300"
            >
              <i class="bi bi-three-dots-vertical"></i>
            </Button>
          </template>
          <DropdownContent>
            <DropdownOption
              @click="emit('preview')"
              description="Ver"
              icon="eye"
            ></DropdownOption>
            <DropdownOption
              @click="emit('edit')"
              description="Editar"
              icon="pencil"
            ></DropdownOption>
            <DropdownOption
              @click="emit('editions')"
              description="Ediciones"
              icon="book"
            ></DropdownOption>
            <DropdownOption
              @click="emit('delete')"
              description="Eliminar"
              icon="trash"
            ></DropdownOption>
            <DropdownOption
              @click="emit('download')"
              description="Descargar"
              icon="download"
            ></DropdownOption>
            <DropdownOption description="Descargable">
              <template #custom>
                <div class="ml-1">
                  <FormSwitch
                    :switch-id="`${book.id!}`"
                    :value="book.isPrintable!"
                    @toggle="emit('toggleDownloadable')"
                  ></FormSwitch>
                </div>
              </template>
            </DropdownOption>
          </DropdownContent>
        </Dropdown>
      </div>
    </div>
    <!-- Card Content -->
    <div class="flex grow flex-col p-5">
      <!-- Card body -->
      <!-- Rating -->
      <div class="flex flex-wrap items-center justify-between">
        <!-- Rating -->
        <div class="mr-2 flex items-center space-x-2">
          <!-- Stars -->
          <div class="flex space-x-1">
            <button v-for="n in 5">
              <i
                :class="
                  n <= book.editions[0]?.rating
                    ? 'text-[#9BA900]'
                    : 'text-slate-300'
                "
                class="bi bi-star-fill text-[1.25rem]"
              ></i>
            </button>
          </div>
        </div>
      </div>
      <div class="my-2">
        <h3
          class="max-w-full overflow-hidden text-ellipsis whitespace-nowrap text-lg font-semibold text-slate-800"
        >
          {{ book.title }}
        </h3>
        <div class="mt-2 text-sm">
          {{ book.editions[0]?.authors[0]?.lastname }},
          {{ book.editions[0]?.authors[0]?.name }}
        </div>
      </div>
    </div>
  </div>
</template>
