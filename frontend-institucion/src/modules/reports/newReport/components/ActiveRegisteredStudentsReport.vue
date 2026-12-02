<script setup lang="ts">
  import Button from '@/common/ui/components/Button.vue'
  import { FormBuilder } from '@/common/ire-forms'
  import { onMounted, onUpdated, ref, watch } from 'vue'
  import Table from './Table.vue'
  import domain from '../domain'
  import ListLoader from '@/common/ui/components/ListLoader.vue'
  import Pagination3 from '@/common/ui/components/Pagination3.vue'
  import { toastError } from '@/common/ui/services/toast.service'
import { ReportDto } from '../models'

  const loading = ref<boolean>(true)
  const loadingDownload = ref<boolean>(false)

  const institution = ref<number>(0)
  const list = ref<any[]>([])
  const page = ref<number>(0)
  const pageSize = ref<number>(0)
  const total = ref<number>(0)

  const columns = [
    { key: 'institution', label: 'Institución' },
    { key: 'totalStudents', label: 'Estudiantes activos' },
    { key: 'readerStudents', label: 'Estudiantes lectores' },
  ]

  const getSelect = () => {
    domain
      .getInstitutions()
      .then((response) => {
        const data: any = response.data
        data.splice(0, 0, {
          label: 'Todas las instituciones',
          value: 0,
        })
        form.fields.select.updateOptions({ options: data, index: 0 })
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally()
  }

  const getReport = () => {
    loading.value = true
    domain
      .ActiveRegisteredStudentsReport(page.value, institution.value)
      .then((response) => {
        const data: any = response.data
        list.value = data.students
        page.value = data.page
        pageSize.value = data.pageSize
        total.value = data.total
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally(() => {
        loading.value = false
      })
  }

  const form = FormBuilder.build2({
    fields: {
      select: {
        controlType: 'select',
        options: [],
        required: false,
        onValueChange: (value) => {
          if (value !== null) {
            institution.value = value
            page.value = 0
          }
        },
      },
    },
  })

  const changePage = (index: number) => {
    page.value = index
    getReport()
  }

  const exportData = () => {
    loadingDownload.value = true
    console.log(institution.value)
    const data: ReportDto = {
      columns: columns,
      reportName: 'Reporte de estudiantes activos y registrados',
      reportId: 6,
      institutionId: institution.value,
    }
    domain.downloadReport(data).finally(() => {
      loadingDownload.value = false
    })
  }

  watch(institution, () => {
    getReport()
  })

  onMounted(() => {
    page.value = 0
    getSelect()
    getReport()
  })

  onUpdated(() => {
    console.log('Renderizado completado')
  })
</script>

<template>
  <div class="flex flex-row items-center justify-between py-5">
    <div class="flex">
      <ire-form :controller="form"></ire-form>
    </div>

    <div class="flex">
      <Button
        :disabled="loadingDownload || total === 0"
        @click="exportData()"
      >
        Exportar: <b>{{ total }}</b>
      </Button>
    </div>
  </div>

  <div
    v-if="total > 0 && !loading"
    class="mx-auto w-full"
  >
    <div v-if="!loading">
      <div class="myScroll ire-table overflow-x-auto">
        <table class="w-full table-auto">
          <thead
            class="rounded-sm bg-slate-50 text-xs uppercase text-slate-400"
          >
            <tr>
              <th
                class="p-2 text-left"
                v-for="col in columns"
              >
                <div class="text-left font-semibold">{{ col.label }}</div>
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 text-sm font-medium">
            <tr v-for="item in list">
              <td
                class="p-2"
                v-for="col in columns"
              >
                <div class="text-left">{{ item[col.key] }}</div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div
        v-if="total > pageSize"
        class="p-4"
      >
        <Pagination3
          :index="page"
          :length="Math.ceil(total / pageSize)"
          @selected="changePage($event)"
        ></Pagination3>
      </div>
    </div>
  </div>

  <ListLoader :loading="loading"></ListLoader>

  <div
    class="mt-4 text-center text-xl"
    v-if="!loading && total === 0"
  >
    {{ 'Sin resultados' }}
  </div>
</template>

<style scoped>
</style>
