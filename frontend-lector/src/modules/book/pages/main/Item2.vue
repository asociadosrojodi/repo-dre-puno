<script setup lang="ts">
  import { BookDTO } from '../../models'
  import { getStorageUrlExternal } from '@/common/services/environment'
  import Button from '@/common/ui/components/Button.vue'
  import { watch, onMounted } from 'vue'

  const props = defineProps<{
    show?: boolean
    book: BookDTO
  }>()

  // watch(
  //   () => props.book,
  //   (value) => {
  //     console.log('🚀 ~ file: Item2.vue:13 ~ watch ~ value', value)
  //   }
  // )

  // onMounted(() => {
  //   console.log('🚀 ~ file: Item2.vue:14 ~ props.book', props.book)
  // })

  const emit = defineEmits<{
    (e: 'dropDownChange', state: boolean): void
    (e: 'edit'): void
    (e: 'delete'): void
    (e: 'editions'): void
  }>()

  const imageNotFounnd = (event: Event) => {
    props.book.lastEdition.front = null
  }
</script>
<template>
  <div
    class="flex h-full min-w-[9rem] max-w-[18rem] flex-1 cursor-pointer flex-col overflow-hidden rounded-sm bg-white font-dm-sans"
  >
    <!-- Image -->
    <div class="relative h-full rounded-lg border">
      <img
        @error="imageNotFounnd($event)"
        v-if="book.lastEdition != undefined && book.lastEdition.front !== null"
        class="aspect-[3/4] rounded-lg object-cover"
        :src="getStorageUrlExternal(book.lastEdition.front,book.isAssigned)!"
        :alt="book.title"
      />
      <div
        v-else
        class="flex aspect-[3/4] items-center justify-center"
      >
        <i class="bi bi-book text-[6rem] text-selected-color"></i>
      </div>
    </div>

    <!-- Card Content -->
    <div class="flex grow flex-col p-5">
      <!-- Card body -->
      <!-- Rating -->
      <div class="mb-2">
        <h3
          class="max-w-full overflow-hidden text-ellipsis whitespace-nowrap text-sm font-bold text-[#42526E]"
        >
          {{ book.title }}
        </h3>
      </div>
      <div class="mb-2 flex flex-wrap items-center justify-between">
        <!-- Rating -->
        <div class="mr-2 flex items-center space-x-2">
          <!-- Stars -->
          <div class="flex space-x-1">
            <button v-for="n in 5">
              <i
                :class="
                  n <= book.lastEdition.rating
                    ? 'text-[#9BA900]'
                    : 'text-slate-300'
                "
                class="bi bi-star-fill text-[1.25rem]"
              ></i>
            </button>
          </div>
        </div>
      </div>

      <div class="text-sm text-[#42526E]">
        {{ book.lastEdition?.authors[0]?.lastname }},
        {{ book.lastEdition?.authors[0]?.name }}
      </div>
    </div>
  </div>
</template>
