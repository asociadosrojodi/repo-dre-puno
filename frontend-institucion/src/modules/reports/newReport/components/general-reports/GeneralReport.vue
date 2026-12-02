<script setup lang="ts">
  import Button from '@/common/ui/components/Button.vue'
  import { onMounted, onUpdated, ref, watch } from 'vue'
  import domain from '../../domain'
  import ListLoader from '@/common/ui/components/ListLoader.vue'
  import Pagination3 from '@/common/ui/components/Pagination3.vue'
  import { toastError } from '@/common/ui/services/toast.service'
  import DropdownReports from '../DropdownReports.vue'
  import { ReportUtility } from '@/common/ui/services/report.utility'
  import DropdownFilter  from './DropdownFilter.vue'
import { FilterGeneralReport } from '../../models'
import { REPORT_LIST } from '../../content'
  
  const loading = ref<boolean>(true)
  const loadingDownload = ref<boolean>(false)

  const career = ref<number>(0)
  const list = ref<any[]>([])
  const page = ref<number>(0)
  const pageSize = ref<number>(0)
  const total = ref<number>(0)

  const filter  = ref<FilterGeneralReport>({
    careerIds: null,
    categoryIds: null,
    isBought: null
  })

  const columns = [
    { key: 'title', name: 'Título',nowrap: false },
    { key: 'authors', name: 'Autores',nowrap: true },
    { key: 'editorial', name: 'Editorial',nowrap: true  },
    { key: 'isbn', name: 'ISBN',nowrap: false  },
    { key: 'source', name: 'Fuente',nowrap: false  },
    { key: 'careers', name: 'Carreras' ,nowrap: true },
    { key: 'language', name: 'Idioma',nowrap: false  },
    { key: 'categoryName', name: 'Categoría',nowrap: false  },
    { key: 'isBought', name: 'Comprado' ,nowrap: false },
  ]

  const getReport = () => {
    loading.value = true
    domain
      .getBookReport(page.value, filter.value)
      .then((response) => {
        const data: any = response.data
        list.value = data.data
        page.value = data.pagination.current
        pageSize.value = data.pagination.pages
        total.value = data.pagination.total
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally(() => { 
        loading.value = false
      })
  }
  
  const handleSelect = (aux : FilterGeneralReport) => {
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
    domain.downloadGeneralReport(filter.value).finally(() => {
      loadingDownload.value = false
    })
  }

  watch(career, () => {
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

<template>
  <div class="mb-4 flex lg:flex-auto flex-wrap items-center justify-between gap-2">
    <div class="flex flex-auto order-1" >
      <h1 class="text-2xl font-bold text-slate-800 md:text-3xl flex">
        <img :src="REPORT_LIST[0].icon"> {{REPORT_LIST[0].name }}
      </h1>
    </div>

    <div class="flex order-2 xs:order-4">
        <DropdownFilter 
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
      <div class="ire-table rounded-lg shadow-md overflow-x-auto">
        <table class="w-full table-auto">
          <thead
            class="rounded-md bg-white text-xs uppercase text-slate-400"
          >
            <tr>
              <th
                class="p-1 text-left"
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
                    <img src="/src/assets/svg/book.svg" class="w-6 h-6 p-1 rounded-full"
                     :class=" ReportUtility.getBgColor() "
                    >
                  </div>
                  <div class="min-w-[20rem]">
                    <label class="text-stone-600 text-xs capitalize">{{ item.title }}</label>
                    <p class="text-left text-xs text-slate-400"> {{ item.numberPages }} paginas - {{ ReportUtility.transforNumToOrdinal(item.numberEdition) }} edicion - {{ item.date }}</p>
                  </div>
                </div>
              </td>
              <td nowrap>
                <ul class="text-left list-disc list-inside">
                    <li class="text-stone-600 text-xs !capitalize" v-for="author in ReportUtility.getAutors(item.authors)">
                        {{ author.length > 50 ? author.substring(0, 50) + '...' : author }}
                    </li>
                  </ul>
              </td>
              <td nowrap class="p-1">
                <div class="text-left text-xs">{{ item.editorial }}</div>
              </td>
              <td  nowrap class="p-1 isbn-column">
                <div class="text-left text-xs">{{ item.isbn }}</div>
              </td>
              <td nowrap class="p-1">
                <div class="text-left text-xs">{{ item.source }}</div>
              </td>
              <td nowrap class="p-1">
                  <ul class="text-left list-disc list-inside">
                    <li class="text-stone-600 text-xs"  v-for="author in ReportUtility.getListfromString(item.careers)">
                    {{ author }}
                    </li>
                  </ul>
              </td>
              <td class="p-1">
                <div class="text-left text-xs">{{ item.language }}</div>
              </td>
              <td class="p-1 text-center">
                <span class="px-2 py-1 text-xs font-semibold text-green-400 rounded bg-green-100">
                  {{ item.categoryName }}
                </span>
              </td>
              <td class="p-1 text-center">
                <span class="px-2 py-1 text-xs font-semibold rounded bg-slate-100"
                  :class="{ 'bg-purple-100 text-purple-400': item.isBought === 'Si' }"
                >
                  {{ item.isBought }}
                </span>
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
          :total-page="4"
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

