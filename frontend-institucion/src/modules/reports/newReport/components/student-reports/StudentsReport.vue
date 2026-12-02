<script setup lang="ts">
  import Button from '@/common/ui/components/Button.vue'
  import { onMounted, onUpdated, ref } from 'vue'
  import domain from '../../domain'
  import ListLoader from '@/common/ui/components/ListLoader.vue'
  import Pagination3 from '@/common/ui/components/Pagination3.vue'
  import { toastError } from '@/common/ui/services/toast.service'
  import DropdownReports from '../DropdownReports.vue'
  import { REPORT_LIST } from '../../content'
  import FilterStudentReport from './FilterStudentReport.vue'
  import { ReportUtility } from '@/common/ui/services/report.utility'
  import { FilterStudentsReport } from '../../models'

  const loading = ref<boolean>(true)
  const loadingDownload = ref<boolean>(false)

  const list = ref<any[]>([])
  const page = ref<number>(0)
  const pageSize = ref<number>(0)
  const total = ref<number>(0)

  const filter  = ref<FilterStudentsReport>({
    careerIds: null
  })

  const columns = [
    {
      key: 
      'fullname', 
      name: 'Nombre',
      nowrap: false,
      align: 'text-left',
    },
    { 
      key: 
      'dni', 
      name: 'DNI', 
      nowrap: false,
      align: 'text-center',  
    },
    { 
      key: 'phone', 
      name: 'TELÉFONO',
      nowrap: false,
      align: 'text-center',
    },
    { 
      key: 'email', 
      name: 'Correo',
      nowrap: false,  
      align: 'text-left',
    },
    { 
      key: 'career', 
      name: 'Carrera',
      nowrap: false,
      align: 'text-left',
    },
  ]

  const getReport = () => {
    loading.value = true
    domain
      .getStudents(page.value,filter.value)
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

  const changePage = (index: number) => {
    page.value = index
    getReport()
  }

  const handleSelect = (aux : FilterStudentsReport) => {
    filter.value = aux
    page.value = 0
    getReport()
  }

  const exportData = () => {
    loadingDownload.value = true
    domain.downloadStudents(filter.value).finally(() => {
      loadingDownload.value = false
    })
  }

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
        <img :src="REPORT_LIST[1].icon"> {{REPORT_LIST[1].name }}
      </h1>
    </div>

    <div class="flex order-2 xs:order-4">
        <FilterStudentReport 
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
      <DropdownReports/>
    </div>

  </div>
  <div
    v-if="total > 0 && !loading"
    class="mx-auto w-full"
  >
    <div v-if="!loading">
      <div class="ire-table rounded-lg shadow-md overflow-x-auto" >
        <table class="w-full table-auto">
          <thead
            class="rounded-md bg-white text-xs uppercase text-slate-400"
          >
            <tr>
              <th
                class="p-1"
                :class="col.align"
                v-for="col in columns"
              >
                <div class="font-semibold">{{ col.name }}</div>
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 text-sm font-medium">
            <tr v-for="item in list">
              <td  class="p-1">
                <div class="text-left flex gap-1 justify-left items-center">
                  <div class="min-w-[2rem]">
                    <img src="@/assets/svg/user.svg" class="w-6 h-6 p-1 rounded-full"
                     :class=" ReportUtility.getBgColor() "
                    >
                  </div>
                  <div class="">
                    <label class="text-stone-600 text-xs capitalize">{{ item.fullname }}</label><br>
                    <span class="lowercase rounded-lg px-2 py-0.5 text-[0.6rem] leading-[0.65rem] m-0"
                      :class=" item.isActive ? 'bg-[#DDF6E8] text-green-500' : 'bg-[#FFDDDD] text-red-500' "
                    >
                      {{ item.isActive }}
                    </span>
                  </div>
                </div>
              </td>
              <td nowrap class="p-1">
                <div class="text-center text-xs">{{ item.dni }}</div>
              </td>
              <td nowrap class="p-1">
                <div class="text-center text-xs">{{ item.phone ? item.phone : '---' }}</div>
              </td>
              <td nowrap class="p-1">
                <div class="text-left text-xs">{{ item.email }}</div>
              </td>
              <td class="p-1">
                <div class="text-left text-xs">{{ item.career }}</div>
              </td>
              <td class="p-1">
                <div class="text-left text-xs">{{ item.institution }}</div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <Pagination3
        v-if="total > pageSize"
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
