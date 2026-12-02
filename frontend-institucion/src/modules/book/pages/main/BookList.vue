<template>
  <div class="relative rounded-sm border border-slate-200 bg-white shadow-lg">
    <div>
      <!-- Table -->
      <div class="myScroll h-[63vh] min-h-[30rem] overflow-auto">
        <table class="w-full table-auto divide-y divide-slate-200">
          <!-- Table header -->
          <thead
            class="sticky top-0 z-20 border-t border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500"
          >
            <tr>
              <th class="whitespace-nowrap px-2 py-3 first:pl-5 last:pr-5">
                <div class="text-left font-semibold">Portada</div>
              </th>
              <th class="whitespace-nowrap px-2 py-3 first:pl-5 last:pr-5">
                <div class="text-left font-semibold">Nombre</div>
              </th>
              <th class="whitespace-nowrap px-2 py-3 first:pl-5 last:pr-5">
                <div class="text-left font-semibold">Autor(es)</div>
              </th>
              <th class="whitespace-nowrap px-2 py-3 first:pl-5 last:pr-5">
                <div class="text-center font-semibold">Acciones</div>
              </th>
            </tr>
          </thead>
          <!-- Table body -->
          <BookListItem
            v-for="(item, index) in booklist"
            :book="item.book"
          >
            <template #actions>
              <Dropdown
                class="absolute top-0 right-0 inline-flex"
                :from-right="true"
                @change="
                  emit('dropDownChange', { index: index, state: $event })
                "
                :show="item.show"
              >
                <template #trigger>
                  <Button
                    :outline="true"
                    class="aspect-square rounded-full bg-white hover:bg-slate-200"
                  >
                    <i class="bi bi-three-dots-vertical"></i>
                  </Button>
                </template>
                <DropdownContent>
                  <DropdownOption
                    @click="emit('preview', { book: item.book, index: index })"
                    description="Ver"
                    icon="eye"
                  ></DropdownOption>
                  <DropdownOption
                    @click="emit('edit', { book: item.book, index: index })"
                    description="Editar"
                    icon="pencil"
                  ></DropdownOption>
                  <DropdownOption
                    @click="emit('editions', item.book.id!)"
                    description="Ediciones"
                    icon="book"
                  ></DropdownOption>
                  <DropdownOption
                    @click="
                      emit('delete', {
                        id: item.book.id!,
                        index: index,
                        title: item.book.title,
                      })
                    "
                    description="Eliminar"
                    icon="trash"
                  ></DropdownOption>
                  <DropdownOption description="Descargable">
                    <template #custom>
                      <div class="ml-1">
                        <FormSwitch
                          :switch-id="`${item.book.id!}`"
                          :value="item.book.isPrintable!"
                          @toggle="
                            emit('toggleDownloadable', {
                              book: item.book,
                              index: index,
                            })
                          "
                        ></FormSwitch>
                      </div>
                    </template>
                  </DropdownOption>
                </DropdownContent>
              </Dropdown>
            </template>
          </BookListItem>
        </table>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
  import Dropdown from '@/common/ui/components/dropdown/Dropdown.vue'
  import DropdownContent from '@/common/ui/components/dropdown/DropdownContent.vue'
  import DropdownOption from '@/common/ui/components/dropdown/DropdownOption.vue'
  import FormSwitch from '@/modules/users/components/FormSwitch.vue'
  import { CompleteBook } from '../../models'
  import BookListItem from './BookListItem.vue'
  import Button from '@/common/ui/components/Button.vue'

  const props = defineProps<{
    booklist?: { show: boolean; book: CompleteBook }[]
  }>()

  const emit = defineEmits<{
    (e: 'dropDownChange', value: { index: number; state: boolean }): void
    (e: 'preview', value: { book: CompleteBook; index: number }): void
    (e: 'edit', value: { book: CompleteBook; index: number }): void
    (e: 'delete', value: { id: number; index: number; title: string }): void
    (e: 'editions', id: number): void
    (e: 'toggleDownloadable', book: { book: CompleteBook; index: number }): void
    (e: 'download', book: CompleteBook): void
  }>()
</script>

<style>
  /* ===== Scrollbar CSS ===== */
  /* Firefox */
  .myScroll {
    scrollbar-width: auto;
    scrollbar-color: #969696 #ffffff;
  }

  /* Chrome, Edge, and Safari */
  .myScroll::-webkit-scrollbar {
    height: 12px;
    width: 12px;
  }

  .myScroll::-webkit-scrollbar-track {
    background: #ffffff;
  }

  .myScroll::-webkit-scrollbar-thumb {
    background-color: #969696;
    border-radius: 10px;
    border: 3px solid #ffffff;
  }
</style>
