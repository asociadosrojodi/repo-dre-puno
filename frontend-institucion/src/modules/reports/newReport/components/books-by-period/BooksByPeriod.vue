<script setup lang="ts">
  import { onMounted, onUpdated, ref } from 'vue'
  import domain from '../../domain'
  import ListLoader from '@/common/ui/components/ListLoader.vue'
  import Pagination3 from '@/common/ui/components/Pagination3.vue'
  import { toastError, toastSuccess } from '@/common/ui/services/toast.service'
  import { REPORT_LIST } from '../../content'
  import DropdownReports from '../DropdownReports.vue'
  import { ReportUtility } from '@/common/ui/services/report.utility'
  import { InstitutionPeriod, InstitutionPeriodDetail } from '../../models';
  import ByPeriodFilter from './ByPeriodFilter.vue'
  import Button from '@/common/ui/components/Button.vue'

  const columns = [
    { key: 'title', label: 'títulos', class: 'text-left', },
    { key: 'authors', label: 'Autores',  class: 'text-left', },
    { key: 'isbn', label: 'Isbn',  class: 'text-left', },
    { key: 'Estudiante', label: 'Estudiante',  class: 'text-left', },
    { key: 'visitedAt', label: 'Fecha',  class: 'text-center', }
  ]

  const institutionSelected = ref<InstitutionPeriod | null>(null)
  const page = ref<number>(0)
  const pageSize = ref<number>(0)
  const total = ref<number>(0)
  const list = ref<InstitutionPeriodDetail[] | null>(null)
  const loading = ref<boolean>(true)
  const loadingDownload = ref<boolean>(false)

  const selectedInstitution = (institution: InstitutionPeriod) => {
    institutionSelected.value = institution
    detailReport(institution.institutionId)
  }
  const detailReport = (institution:number) => {
    loading.value = true
    domain
      .booksByPeriodDetail({
        page: page.value,
        institutionId: institution,
        initDate: filters.startDate,
        endDate: filters.endDate
      })
      .then(({data}) => {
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


  onMounted(() => {
    domain
      .booksByPeriod(page.value)
      .then(({data}) => {
        selectedInstitution(data.students[0])
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally(() => {
      })
      page.value = 0
    })
    
    onUpdated(() => {
      console.log('Renderizado completado')
      loading.value = false
  })
  const filters : {
    startDate: string | null,
    endDate: string | null
  } = {
    startDate: null,
    endDate: null
  }
  const handleFilters = (aux: {
    startDate: string | null,
    endDate: string | null
  }) => {
    console.log({filters})
    filters.startDate = aux.startDate
    filters.endDate = aux.endDate
    detailReport(institutionSelected.value?.institutionId!)
  }

  const exportData = () => {
    loadingDownload.value = true
    domain
      .exportBooksByPeriod(
        {
          initDate: filters.startDate!,
     endDate: filters.endDate!,
        page:page.value
        }
      )
      .then(() => {
        toastSuccess('Reporte exportado')
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally(() => {
        loadingDownload.value = false
      })
  }

  const changePage = (index: number) => {
    page.value = index
  }

</script>
<template>
  <div class="mb-4 flex lg:flex-auto flex-wrap items-center justify-between gap-2">
   <div class="flex flex-auto order-1">
     <h1 class="text-2xl font-bold text-slate-800 md:text-3xl flex">
       <img :src="REPORT_LIST[3].icon"> {{REPORT_LIST[3].name }}
     </h1>
   </div>

   <div class="flex order-2 xs:order-4">
       <!-- <FilterStudentReport 
          @filter="() => ''"
       /> -->
   </div>

   <div class="flex order-4 xs:order-2">
     <DropdownReports />
   </div>

 </div>

 <div class="mx-auto w-full">
   <div class="flex gap-2 w-full" >
     <div class="w-[100%]">
       <template v-if="list">
         <div class="p-2 flex lg:flex-auto flex-wrap items-center justify-between gap-2">
           <div class="flex flex-auto order-1">
             <h1 class="text-lg font-bold text-slate-800 flex">
               Registro de visitas
             </h1>
           </div>

           <div class="flex order-2 xs:order-4">
               <ByPeriodFilter 
                 @filter="handleFilters($event)"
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
         </div>

         <div class="myScroll ire-table overflow-x-auto" v-if="!loading" style="background: #F8F7FA;">
           <table class="w-full table-auto">
             <thead
               class="rounded-sm text-xs uppercase text-slate-400"
             >
               <tr>
                 <th
                   class="p-2"
                    :class="col.class"
                   v-for="col in columns"
                 >
                   <div class="text-left font-semibold">{{ col.label }}</div>
                 </th>
               </tr>
             </thead>
             <tbody class="divide-y divide-slate-100 text-sm font-medium">
               <tr v-for="item in list">
                 <td  class="p-1">
                   <div class="text-left flex gap-1 justify-left items-center">
                     <div class="min-w-[1.5rem]">
                       <img src="/src/assets/svg/book.svg" class="w-6 h-6 p-1 rounded-full"
                       :class=" ReportUtility.getBgColor() "
                       >
                     </div>
                     <div class="min-w-[15rem]">
                       <label class="text-stone-600 text-xs capitalize">{{ item.title }}</label>
                       <p class="text-left text-xs text-slate-400"> {{ item.numberPages }} paginas - {{ ReportUtility.transforNumToOrdinal(item.numberEdition) }}</p>
                       
                     </div>
                   </div>
                 </td>
                 <td nowrap>
                   <ul class="text-left list-disc list-inside" v-if="item.authors">
                     <li class="text-stone-600 text-xs !capitalize" v-for="author in ReportUtility.getAutors(item.authors)">
                       {{ author }}
                     </li>
                   </ul>
                   <template v-else> 
                     <div class="text-left text-xs">Sin autores</div>
                   </template>
                 </td>
                 <td nowrap class="p-1">
                   <div class="text-left text-xs">{{ item.isbn }}</div>
                 </td>
                 <td nowrap class="p-1">
                   <div class="text-left text-xs">
                     {{ item.email }}
                   </div>
                 </td>
                 <td class="p-1" nowrap>
                   <div class="text-center text-xs">{{ item.visitedAt }}</div>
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
         ></Pagination3>

               
         
        </template>
        <ListLoader :loading="loading"></ListLoader>

     </div>
   </div>
 </div>

</template>
<style scoped>
</style>
