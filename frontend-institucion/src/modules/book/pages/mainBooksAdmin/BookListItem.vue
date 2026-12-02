<template>
  <tbody class="text-sm">
    <!-- Row -->
    <tr
      class="cursor-pointer hover:bg-blue-200"
      @click="$emit('select-row')"
    >
      <td class="whitespace-nowrap px-2 py-3 first:pl-5 last:pr-5">
        <div>
          <img
            class="aspect-[3/4] h-10"
            :src="getFromAdminServer(book.lastEdition[0].front)!"
            alt=""
          />
        </div>
      </td>
      <td class="max-w-[50ch] whitespace-nowrap px-2 py-3 first:pl-5 last:pr-5">
        <div class="overflow-hidden text-ellipsis whitespace-nowrap">
          {{ book.title }}
        </div>
      </td>
      <td class="max-w-[40ch] px-2 py-3 first:pl-5 last:pr-5">
        <div class="overflow-hidden text-ellipsis whitespace-nowrap">
          {{ book.lastEdition[0].authors[0].name }}
          {{ book.lastEdition[0].authors[0].lastname }}
        </div>
      </td>
      <td class="whitespace-nowrap px-2 py-3 first:pl-5 last:pr-5">
        <div class="flex justify-center">
          <slot name="actions"></slot>
        </div>
      </td>
    </tr>
  </tbody>
</template>

<script setup lang="ts">
  import { FullBook } from '../../models'
  import { getFromAdminServer } from '@/common/services/environment'

  const props = defineProps<{
    book: FullBook
  }>()

  const emit = defineEmits(['select-row'])
</script>
