<script setup lang="ts">
  import Button from '@/common/ui/components/Button.vue'
  import { FormBuilder } from '@/common/ire-forms'
  import { onMounted, onUpdated, ref, watch } from 'vue'
  import domain from '../../domain'
  import ListLoader from '@/common/ui/components/ListLoader.vue'
  import Pagination3 from '@/common/ui/components/Pagination3.vue'
  import { toastError } from '@/common/ui/services/toast.service'
  import { ReportDto } from '../../models'
  import { REPORT_LIST } from '../../content'
  import DropdownReports from '../DropdownReports.vue'
  import { ReportUtility } from '@/common/ui/services/report.utility'

  const loading = ref<boolean>(true)
  const loadingDownload = ref<boolean>(false)

  const institution = ref<number>(0)
  const list = ref<any[]>([])
  const page = ref<number>(0)
  const pageSize = ref<number>(0)
  const total = ref<number>(0)

  const columns = [
    { 
      key: 'totalStudents', 
      label: 'Estudiantes activos',
      class: 'text-center',
    },
    { 
      key: 'readerStudents', 
      label: 'Estudiantes lectores',
      class: 'text-center',
    },
    { 
      key: 'nonReaderStudents', 
      label: 'Estudiantes no lectores',
      class: 'text-center',
    },
  ]

  const getReport = () => {
    loading.value = true
    domain
      .readershipByInstitute(page.value, institution.value)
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
      reportName: 'reporte-estudiantes-por-instituto',
      reportId: 2,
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
    getReport()
  })

  onUpdated(() => {
    console.log('Renderizado completado')
  })
</script>

<template style="background: #F8F7FA;">
  <div class="mb-4 flex lg:flex-auto flex-wrap items-center justify-between gap-2">
    <div class="flex flex-auto order-1">
      <h1 class="text-2xl font-bold text-slate-800 md:text-3xl flex">
        <img :src="REPORT_LIST[2].icon"> {{ REPORT_LIST[2].name }}
      </h1>
    </div>

    <div class="flex order-3">
      <Button
      class="min-w-[10rem] bg-indigo-500"
        :disabled="loadingDownload || total === 0"
        @click="exportData()"
        :loading="loadingDownload"
      >
        Exportar
      </Button>
    </div>

    <div class="flex order-4 xs:order-2">
      <DropdownReports />
    </div>

  </div>

  <div
    v-if="total > 0 && !loading"
    class="mx-auto w-full"
  >
    <div v-if="!loading" >
      <div class="myScroll ire-table overflow-x-auto" style="background: #F8F7FA;margin-top: 2rem;">
        
      
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6" style="padding-left: 1rem;padding-right: 1rem;padding-top: 1rem;">
        <div class="bg-white shadow-[0_4px_0px_0px_rgb(99_102_241_/_1)] rounded-lg p-6 text-black">
          <div class="text-center text-sm font-semibold mb-2">Estudiantes activos</div>
          <div class="text-center text-2xl font-bold">{{ list.reduce((sum, item) => sum + item.totalStudents, 0) }}</div>
        </div>
        <div class="bg-white shadow-[0_4px_0px_0px_rgb(34_197_94_/_1)] rounded-lg p-6 text-black">
          <div class="text-center text-sm font-semibold mb-2">Estudiantes lectores</div>
          <div class="text-center text-2xl font-bold">{{ list.reduce((sum, item) => sum + item.readerStudents, 0) }}</div>
        </div>
        <div class="bg-white shadow-[0_4px_0px_0px_rgb(239_68_68_/_1)] rounded-lg p-6 text-black">
          <div class="text-center text-sm font-semibold mb-2">Estudiantes no lectores</div>
          <div class="text-center text-2xl font-bold">{{ list.reduce((sum, item) => sum + item.nonReaderStudents, 0) }}</div>
        </div>
      </div>
      </div>
      <Pagination3
        v-if="total > pageSize"
        :index="Number(page)"
        :length="Math.ceil(total / pageSize)"
        @selected="changePage($event)"
        :total-page="4"
        :info="{
            total: total,
            from: Number(page) * pageSize + 1,
            to: Math.min((Number(page) + 1) * pageSize, total),
          }"
      ></Pagination3>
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

<style scope>
</style>
