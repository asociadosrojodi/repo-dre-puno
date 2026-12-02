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
            v-for="(item, index) in books"
            :book="item.book"
          >
          </BookListItem>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { FullBook } from '../../models'
  import BookListItem from './BookListItem.vue'

  const props = defineProps<{
    books?: { show: boolean; book: FullBook }[]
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
