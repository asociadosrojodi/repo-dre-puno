<script setup lang="ts">

  import Button from '@/common/ui/components/Button.vue'
  import { onMounted, ref } from 'vue'
  import Table from './Table.vue'
  import domain from '../domain'
  import { Book, DuplicatedBook } from '../models'
  import { ExportService } from '@/common/services/export';

  const pagination = ref()
  const list = ref<DuplicatedBook[]>()
  const cols = ref()
  const loading = ref<boolean>(true)

  const getReport = (page: number, career?: number) => {
    loading.value = true
    domain.getDuplicatedReport(page).then((result) => {
      pagination.value = result.data.pagination
      list.value = result.data.data
      cols.value = [
        { key: 'title', name: 'Título' },
        { key: 'isbn', name: 'ISBN' },
        { key: 'category', name: 'Categoría' },
      ]
      loading.value = false
    })
  }

  const changePage = (index: number) => {
    pagination.value.current = index
    getReport(index)
  }

  const exportData = () => {
    const columns = cols.value.map((e: any) => {
      return { key: e.key, header: e.name }
    })

    const rows = list.value!.map((e) => {
      return {
        title: e.title,
        isbn: e.isbn,
        category: e.category,
      }
    })
    ExportService.exportToExcel(columns, rows, 'Reporte de libros duplicados')
  }

  onMounted(() => {
    getReport(0)
  })
</script>
<template>
  <div class="my-2 flex h-fit flex-col sm:flex-row">
    <div class="my-auto sm:ml-auto">
      <Button
        class="w-full sm:w-fit"
        @click="exportData()"
      >
        Exportar
      </Button>
    </div>
  </div>
  <Table
    v-if="!loading"
    :cols="cols"
    :list="list!"
    :pagination="pagination"
    @change-page="changePage($event)"
  >
  </Table>
</template>
