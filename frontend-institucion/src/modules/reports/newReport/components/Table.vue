<script setup lang="ts">
  import { Book, DuplicatedBook } from '../models'
  import ModalBasic from '@/common/ui/components/ModalBasic.vue'
  import Pagination3 from '@/common/ui/components/Pagination3.vue'
  import { onMounted, ref } from 'vue'

  //   props
  const props = defineProps<{
    pagination?: {
      current: number
      pages: number
      total: number
    }
    cols?: { key: string; name: string }[]
    list?: Book[] | DuplicatedBook[]
    modal?: boolean
  }>()


  //   variables
  const colsNumber = ref<number>(0)
  const modalOpen = ref<boolean>(false)

  //   emits
  const emit = defineEmits<{
    (e: 'changePage', index: number): void
    (e: 'close-modal'): void
    (e: 'open-modal', details: any): void
  }>()

  // methods
  const closeModal2 = () => {
    modalOpen.value = false
    emit('close-modal')
  }

  const openModal = (item: Book) => {
    modalOpen.value = true
    emit('open-modal', item)
  }

  onMounted(() => {
    colsNumber.value = props.modal
      ? props.cols!.length! + 1
      : props.cols!.length!
  })
</script>
<template>
  <div class="w-full">
    <!-- header -->
    <div
      :class="`grid-cols-${colsNumber}`"
      class="grid w-full bg-slate-700 py-3 text-white"
    >
      <div
        class="mx-auto font-semibold"
        v-for="item in cols"
      >
        {{ item.name }}
      </div>
      <div v-if="modal"></div>
    </div>
    <div class="w-full border-b"></div>
    <!-- body -->
    <div class="custom-scrollbar h-[90vh] overflow-auto">
      <div
        class="grid w-full place-items-center border-b-2 py-2 hover:bg-blue-100"
        :class="`grid-cols-${colsNumber}`"
        v-for="(item, index) in list"
      >
        <div
          class="w-full"
          v-for="(book, i) in Object.entries(item)"
        >
          <div
            class="flex"
            v-if="cols?.some((e) => e.key == book[0])"
          >
            <div
              :class="typeof book[1] == 'string' ? 'mr-auto' : 'mx-auto'"
              v-if="!Array.isArray(book[1])"
            >
              {{ book[1] }}
            </div>
            <div
              class="mx-auto flex flex-wrap items-center justify-center"
              v-else
            >
              <div
                v-for="chip in book[1]"
                class="mx-[0.05rem] my-[0.05rem] inline-flex rounded-full bg-indigo-500 px-2.5 py-1 text-center text-xs font-medium text-white"
              >
                {{ chip }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- footer -->
    <div v-if="pagination">
      <Pagination3
        class="mt-4"
        :length="Math.ceil(pagination!.total / pagination!.pages)"
        :index="pagination?.current"
        @selected="emit('changePage', $event)"
      ></Pagination3>
    </div>
    <ModalBasic
      v-if="modal"
      :open="modalOpen"
      @close-modal="closeModal2()"
      title="Detalles del libro"
      :size="3"
    >
      <slot name="modal"></slot>
    </ModalBasic>
  </div>
</template>
<style>
  /* custom scrollbar */
  .custom-scrollbar::-webkit-scrollbar {
    width: 20px;
  }

  .custom-scrollbar::-webkit-scrollbar-track {
    background-color: #f3f7f8;
  }

  .custom-scrollbar::-webkit-scrollbar-thumb {
    background-color: #334155;
    border-radius: 20px;
    border: 6px solid transparent;
    background-clip: content-box;
  }
  th:nth-child(5), td:nth-child(5) {
    width: 15%; /* Ajusta el ancho de la columna "Editorial" */
}
</style>
