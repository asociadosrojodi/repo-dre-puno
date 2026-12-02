<template>
  <div class="overflow-x-auto">
    <table class="min-w-full border-separate border-spacing-y-2">
      <thead>
        <tr class="text-left">
          <th class="border-b border-gray-200 text-[#34466E]">Portada</th>
          <th class="border-b border-gray-200 text-[#34466E]">Título</th>
          <th class="border-b border-gray-200 text-[#34466E]">Autor(es)</th>
          <th class="border-b border-gray-200 text-[#34466E]">ISBN</th>
          <th class="border-b border-gray-200 text-[#34466E]">Categoría</th>
          <th class="border-b border-gray-200 text-[#34466E]">Calificación</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="(libro, index) in books"
          :key="index"
          class="cursor-pointer bg-white hover:bg-purple-50"
          @click="goTo(libro)"
        >
          <td
            v-for="(cell, cellIdx) in [
              { type: 'img', value: getStorageUrlExternal(libro.lastEdition.front!, libro.isAssigned)! },
              { type: 'text', value: libro.title },
              { type: 'authors', value: libro.lastEdition.authors },
              { type: 'text', value: libro.lastEdition.isbn },
              { type: 'text', value: libro.category.name },
              { type: 'rating', value: libro.lastEdition.rating }
            ]"
            :key="cellIdx"
            :class="[
              'border-y border-gray-200 p-2 text-[#34466E]',
              cellIdx === 0
                ? 'rounded-l-lg border-l border-gray-200 text-sm'
                : 'text-sm',
              cellIdx === 5
                ? 'rounded-r-lg border-r border-gray-200 text-sm'
                : '',
              cellIdx === 3 ? 'text-sm' : '',
            ]"
          >
            <template v-if="cell.type === 'img'">
              <img
                :src="String(cell.value)"
                alt="Portada"
                class="h-14 w-10 rounded object-cover"
              />
            </template>
            <template v-else-if="cell.type === 'text'">
              {{ cell.value }}
            </template>
            <template v-else-if="cell.type === 'authors'">
              <ul>
                <li
                  v-for="(author, idx) in cell.value"
                  :key="idx"
                >
                  <template
                    v-if="
                      typeof author === 'object' &&
                      author !== null &&
                      'name' in author &&
                      'lastname' in author
                    "
                  >
                    {{ author.name }} {{ author.lastname }}
                  </template>
                  <template v-else>
                    {{ author }}
                  </template>
                </li>
              </ul>
            </template>
            <template v-else-if="cell.type === 'rating'">
              <div class="flex items-center">
                <svg
                  v-for="i in 5"
                  :key="i"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  :class="
                    i <= Number(cell.value)
                      ? 'text-yellow-400'
                      : 'text-gray-300'
                  "
                  class="h-5 w-5"
                >
                  <path
                    d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.176 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118l-2.8-2.034c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
                  />
                </svg>
              </div>
            </template>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
  import { ref } from 'vue'
  import { BookDTO } from '../../models'
  import { getStorageUrlExternal } from '@/common/services/environment'
  import router from '@/router'
  const props = defineProps<{
    show?: boolean
    books: BookDTO[]
  }>()
  const goTo = (book: BookDTO) => {
    let query = {}
    if (book.isAssigned)
      query = {
        isAssigned: true,
      }
    const routeData = router.resolve({
      name: 'Book',
      params: { bookId: book.id },
      query,
    })
    window.open(routeData.href, '_blank')
  }
</script>

<style scoped>
  table th,
  table td {
    padding: 0.5rem 0.75rem;
  }
</style>
