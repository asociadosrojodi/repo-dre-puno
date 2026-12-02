<script setup lang="ts">
  import Button from '@/common/ui/components/Button.vue'
  import { onMounted, onUpdated, ref } from 'vue'
  import ListLoader from '@/common/ui/components/ListLoader.vue'
  import Pagination3 from '@/common/ui/components/Pagination3.vue'
  import { toastError } from '@/common/ui/services/toast.service'
  import { FilterStudentsReport, ReportDto } from '../../models'
  import domain from '../../domain'
  import { REPORT_LIST } from '../../content'
  import DropdownReports from '../DropdownReports.vue'
  import { ReportUtility } from '@/common/ui/services/report.utility'
  import FilterReadTime from './FilterReadTime.vue'
    
  const loading = ref<boolean>(true)
  const loadingDownload = ref<boolean>(false)

  const institution = ref<number>(0)
  const list = ref<any[]>([])
  const page = ref<number>(0)
  const pageSize = ref<number>(0)
  const total = ref<number>(0)

  const filter  = ref<FilterStudentsReport>({
    careerIds: null,
  })

  const columns = [
    { key: 'name', label: 'Nombre', class:'text-left' },
    { key: 'documentNumber', label: 'Documento', class:'text-center' },
    { key: 'email', label: 'Email', class:'text-left' },
    { key: 'career', label: 'Carrera', class:'text-left' },
    { key: 'bookTitle', label: 'Título del libro', class:'text-left' },
    { key: 'readingTime', label: 'Tiempo de lectura', class:'text-right' },
  ]

  const getReport = () => {
    loading.value = true
    domain
      .readTimeReport(page.value,filter.value)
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

  const handleSelect = (aux: FilterStudentsReport) => {
    filter.value = aux
    page.value = 0
    getReport()
  }

  const changePage = (index: number) => {
    page.value = index
    getReport()
  }

  const exportData = () => {
    loadingDownload.value = true
    domain.downloadTimeReadReport(filter.value).finally(() => {
      loadingDownload.value = false
    })
  }
  const formatReadingTime = (time: number) => {
  let retorno = '';
  const hours = time / 3600;
  if (hours >= 1) {
    const wholeHours = Math.floor(hours);
    const minutes = Math.round((hours - wholeHours) * 60);
    retorno = `${wholeHours} h ${minutes} m`;
  } else {
    const minutes = time / 60;
    if (minutes >= 1) {
      const wholeMinutes = Math.floor(minutes);
      const seconds = Math.round((minutes - wholeMinutes) * 60);
      retorno = `${wholeMinutes} m ${seconds} s`;
    } else {
      const seconds = time;
      retorno = `${Number(seconds).toFixed(0)} s`; // Asegúrate de que seconds sea un número
    }
  }
  return retorno;
};

  onMounted(() => {
    page.value = 0
    getReport()
  })

  onUpdated(() => {
    console.log('Renderizado completado')
  })
</script>

<template>
  <div class="mb-4 flex lg:flex-auto flex-wrap items-center justify-between gap-2">
    <div class="flex flex-auto order-1">
      <h1 class="text-2xl font-bold text-slate-800 md:text-3xl flex">
        <img :src="REPORT_LIST[4].icon"> {{REPORT_LIST[4].name }}
      </h1>
    </div>

    <div class="flex order-2 xs:order-4">
        <FilterReadTime 
          @filter="handleSelect"
        />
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
    <div v-if="!loading">
      <div class="myScroll ire-table overflow-x-auto" >
        <table class="w-full table-auto">
          <thead
            class="rounded-sm bg-slate-50 text-xs uppercase text-slate-400"
          >
            <tr>
              <th
                class="p-2"
                 :class="col.class"
                v-for="col in columns"
              >
                <div class="font-semibold">{{ col.label }}</div>
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 text-sm font-medium">
            <tr v-for="item in list">
              <td
                class="p-1"
                nowrap
              >
                <div class="text-left flex gap-1 justify-left items-center">
                  <div class="min-w-[2rem]">
                    <img src="@/assets/svg/user.svg" class="w-6 h-6 p-1 rounded-full"
                     :class=" ReportUtility.getBgColor() "
                    >
                  </div>
                  <div class="">
                    <label class="text-stone-600 text-xs capitalize">{{ item.name + ' ' + item.lastName }}</label>
                  </div>
                </div>
              </td>
              <td>
                <div class="text-center text-xs">{{ item.documentNumber }}</div>
              </td>
              <td>
                <div class="text-left text-xs">{{ item.email }}</div>
              </td>
              <td>
                <div class="text-left text-xs">{{ item.career }}</div>
              </td>
              <td>
                <div class="text-left text-xs">{{ item.bookTitle }}</div>
              </td>
              <td>
                <div class="text-right text-xs"> {{ formatReadingTime(item.readingTime) }}</div>
            

             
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
          :info="{
            total: total,
            from: page * pageSize + 1,
            to: Math.min((page + 1) * pageSize, total),
          }"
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
