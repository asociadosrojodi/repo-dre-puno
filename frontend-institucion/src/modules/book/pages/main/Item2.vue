<script setup lang="ts">
  import { FullBook } from '../../models'
  import { getFromAdminServer } from '@/common/services/environment'
  import Dropdown from '@/common/ui/components/dropdown/Dropdown.vue'
  import Button from '@/common/ui/components/Button.vue'
  import DropdownContent from '@/common/ui/components/dropdown/DropdownContent.vue'
  import DropdownOption from '@/common/ui/components/dropdown/DropdownOption.vue'
  import { onMounted, ref } from 'vue'

  const showDownload = ref(false)

  const props = defineProps<{
    show: boolean
    book: FullBook
  }>()

  const emit = defineEmits<{
    (e: 'dropDownChange', state: boolean): void
    (e: 'preview'): void
    (e: 'edit'): void
    (e: 'delete'): void
    (e: 'editions'): void
    (e: 'download'): void
  }>()

  onMounted(() => {
    // Filtro institución
    const getInstitution = window.location.href

    if (getInstitution.includes('andresavelinocaceres')) {
      showDownload.value = true
    }
  })
</script>

<template>
  <div
    class="flex flex-col overflow-hidden rounded-sm border border-slate-200 bg-white shadow-lg"
  >
    <!-- Image -->
    <div class="relative">
      <img
        v-if="book.lastEdition[0] && book.lastEdition[0].front"
        class="aspect-[3/4] object-cover"
        :src="getFromAdminServer(book.lastEdition[0].front)!"
        :alt="book.title"
      />

      <div
        v-else
        class="flex aspect-[3/4] items-center justify-center"
      >
        <i class="bi bi-book text-[6rem] text-indigo-500"></i>
      </div>

      <div
        v-if="showDownload"
        class="absolute top-0 right-0 mt-4 mr-4"
      >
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
              @click="emit('download')"
              description="Descargar"
              icon="download"
            ></DropdownOption>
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
                  n <= book.lastEdition[0]?.rating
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
          {{ book.lastEdition[0]?.authors[0]?.lastname }},
          {{ book.lastEdition[0]?.authors[0]?.name }}
        </div>
      </div>
    </div>
  </div>
</template>
