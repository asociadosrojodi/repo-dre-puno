<script setup lang="ts">
  // import { CompleteBook } from '../../models'
  import { BookDTO } from '../../models'
  import BookImg from '../../../../assets/blankDocument.svg'
  import { getStorageUrlExternal } from '@/common/services/environment'
  import Dropdown from '@/common/ui/components/dropdown/Dropdown.vue'
  import Button from '@/common/ui/components/Button.vue'
  import DropdownContent from '@/common/ui/components/dropdown/DropdownContent.vue'
  import DropdownOption from '@/common/ui/components/dropdown/DropdownOption.vue'
  import Tooltip from '@/common/ui/components/Tooltip.vue'

  const props = defineProps<{
    show: boolean
    book: BookDTO
  }>()

  const emit = defineEmits<{
    (e: 'dropDownChange', state: boolean): void
    (e: 'edit'): void
    (e: 'delete'): void
    (e: 'editions'): void
  }>()

  const imageNotFounnd = (event: Event) => {
    const img = event.target as HTMLImageElement
    img.src = 'src/assets/book.svg'
    img.parentElement?.classList.add('h-[21.2rem]')
    img.classList.add(
      'absolute',
      'top-[50%]',
      'left-[50%]',
      'translate-x-[-50%]',
      'translate-y-[-50%]',
      'h-[6rem]',
      'w-[6rem]'
    )
  }
</script>
<template>
  <div
    class="flex min-w-[9rem] max-w-[18rem] flex-1 cursor-pointer flex-col overflow-hidden rounded-sm bg-white font-dm-sans"
  >
    <!-- Image -->
    <Tooltip
      class=""
      size="md"
    >
      <template #content>
        <div class="relative rounded-lg border">
          <img
            @error="imageNotFounnd($event)"
            v-if="
              book.lastEdition != undefined && book.lastEdition.front !== null
            "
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
      </template>
      <div class="font-dm-sans text-sm text-[#344563]">
        {{ book.title }}
      </div>
    </Tooltip>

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
