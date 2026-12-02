<script setup lang="ts">
  import Button from '@/common/ui/components/Button.vue'
  import Dropdown from '@/common/ui/components/dropdown/Dropdown.vue'
  import DropdownContent from '@/common/ui/components/dropdown/DropdownContent.vue'
  import DropdownOption from '@/common/ui/components/dropdown/DropdownOption.vue'
  import { EditionDTO } from '../../models'

  defineProps<{
    edition: EditionDTO
    show: boolean
  }>()

  const emit = defineEmits<{
    (e: 'dropDownChange', state: boolean): void
    (e: 'preview'): void
    (e: 'delete'): void
    (e: 'edit'): void
    (e: 'editDublinCore'): void
    (e: 'editQuotes'): void
    (e: 'editMultimedia'): void
    (e: 'download'): void
  }>()
</script>

<template>
  <!-- <div class="mx-auto mb-4 flex w-[35rem] flex-row border-b-2 pb-3"> -->
  <div class="flex">
    <img
      v-if="edition.file !== null"
      class="aspect-square w-20 object-cover"
      :src="edition.file.front!"
      :alt="edition.id.toString()"
    />
    <div
      v-else
      class="flex aspect-square w-20 items-center justify-center"
    >
      <i class="bi bi-book-fill text-[2rem] text-indigo-500"></i>
    </div>
    <div class="ml-4 flex flex-grow flex-col">
      <div class="text-2xl">
        {{ edition.dublinCore ? edition.dublinCore.title : 'Sin título' }}
      </div>
      <div>
        {{ edition.dublinCore ? edition.dublinCore.date : 'Sin fecha' }}
      </div>
      <div>{{ edition.numberPages }} páginas</div>
    </div>
    <div class="flex items-center">
      <Dropdown
        class=""
        :from-right="true"
        @change="emit('dropDownChange', $event)"
        :show="show"
      >
        <template #trigger>
          <Button
            text
            class="aspect-square rounded-full"
          >
            <i class="bi bi-three-dots-vertical"></i>
          </Button>
        </template>
        <DropdownContent class="min-w-44">
          <DropdownOption
            @click="emit('preview')"
            description="Ver"
            icon="eye"
          ></DropdownOption>
          <DropdownOption
            @click="emit('delete')"
            description="Eliminar"
            icon="trash"
          ></DropdownOption>
          <DropdownOption
            @click="emit('edit')"
            description="Editar datos"
            icon="pencil"
          ></DropdownOption>
          <DropdownOption
            @click="emit('editDublinCore')"
            description="Editar Dublin Core"
            icon="pencil"
          ></DropdownOption>
          <!-- <DropdownOption
            @click="emit('editQuotes')"
            description="Editar citas"
            icon="pencil"
          ></DropdownOption> -->
          <DropdownOption
            @click="emit('editMultimedia')"
            description="Editar multimedia"
            icon="pencil"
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
</template>
