<script setup lang="ts">
  import Pagination3 from '@/common/ui/components/Pagination3.vue'
  import { ref, watch } from 'vue'
  import domain from '../domain'
  import { DashboardDetailsRequestBody, DownloadRequestBody } from '../models'
  import Button from '@/common/ui/components/Button.vue'

  const props = defineProps<{
    open: boolean
    title: string
    value: string
    id: number
    dbSource?: string
    templateLayout: boolean
    name: string
    show?: boolean
  }>()

  const emit = defineEmits<{
    (e: 'loading', loading: boolean): void
    (e: 'close'): void
  }>()

  const loading = ref(false)
  const headers = ref<string[]>()
  const body = ref<{ name: string; value: number }[]>([])
  const page = ref(0)
  const pageSize = ref(1)
  const total = ref(1)

  const loadingDownload = ref<boolean>(false)

  const getDetails = () => {
    loading.value = true
    emit('loading', loading.value)
    domain
      .getDashboardDetails(buildRequest(), props.templateLayout)
      .then((response) => {
        body.value = response.data.body
        headers.value = response.data.headers
        page.value = response.data.paginate.page
        pageSize.value = response.data.paginate.pageSize
        total.value = response.data.paginate.total
        loading.value = false
        emit('loading', loading.value)
      })
  }

  const fetchPage = (actualPage: number) => {
    page.value = actualPage
    getDetails()
  }

  const buildRequest = () => {
    var requestBody: DashboardDetailsRequestBody = {
      key: props.value,
      page: page.value,
      parameters: {
        id: props.id,
        dbSource: props.dbSource,
      },
    }

    return requestBody
  }

  const downloadRequest = () => {
    var requestBody: DownloadRequestBody = {
      key: props.value,
      name: props.title,
      parameters: {
        id: props.id,
        dbSource: props.dbSource,
      },
    }

    return requestBody
  }

  const exportData = () => {
    loadingDownload.value = true
    domain.download(downloadRequest(), props.templateLayout).finally(() => {
      loadingDownload.value = false
    })
  }

  watch(
    () => props.open,
    (show) => {
      if (show) {
        page.value = 0
        pageSize.value = 1
        total.value = 1
        getDetails()
      }
    }
  )
</script>

<template>
  <div class="px-8 pb-6">
    <!-- Header -->
    <div class="mb-4 flex w-full flex-col pb-4 md:flex-row">
      <!-- titulo -->
      <div class="flex-1 text-lg font-medium text-gray-500">
        <div
          class="w-fit after:mt-1 after:block after:h-1 after:w-1/2 after:bg-blue-900"
        >
          {{ title }} - {{ name }}
        </div>
      </div>

    <div class="flex-2" style="    display: flex;
    gap: 3px;">
      <div
        v-if="body.length > 0 && value !== 'topStudentsByCareer'"
        class=""
      >
        <Button
          class="w-full sm:w-fit"
          :disabled="loadingDownload"
          @click="exportData()"
        >
          Exportar: <b>{{ total }}</b>
        </Button>
      </div>
      <div class="my-2"></div>
      <div
        v-if="body.length > 0 && value !== 'topStudentsByCareer' && show"
        class=""
      >
        <Button
          class="w-full sm:w-fit ml-2"
          @click="$emit('close')"
        >
          Volver
        </Button>
      </div>
    </div>
      
    </div>
    <!-- new table -->
    <div v-if="body.length > 0">
      <div class="table-scroll h-[50vh] overflow-auto">
        <table class="w-full">
          <!-- Table header -->
          <thead
            class="sticky top-0 border-t border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500"
          >
            <tr>
              <th
                v-for="item in headers"
                class="whitespace-nowrap px-2 py-3 first:pl-5 last:pr-5"
              >
                <div class="text-left font-semibold">{{ item }}</div>
              </th>
            </tr>
          </thead>
          <!-- Table body -->
          <tbody class="divide-y divide-slate-200 text-sm">
            <tr
              v-for="row in body"
              class="even:bg-gray-50 hover:bg-blue-50"
            >
              <td
                v-for="value in Object.values(row)"
                class="whitespace-nowrap px-2 py-3 first:pl-5 last:pr-5"
              >
                <div class="text-left" style="text-wrap: wrap;">{{ value }}</div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="mt-6">
        <Pagination3
          :length="Math.ceil(total / pageSize)"
          :index="page"
          @selected="fetchPage($event)"
        ></Pagination3>
      </div>
    </div>
    <div
      class="w-full py-6 text-center"
      v-else
    >
      [ No hay datos disponibles ]
    </div>
  </div>
</template>
<style>
  .table-scroll {
    scrollbar-width: auto;
    /* scrollbar-color: #96969600 #ffffff00; */
  }

  /* Chrome, Edge, and Safari */
  .table-scroll::-webkit-scrollbar {
    height: 12px;
    width: 12px;
  }

  .table-scroll::-webkit-scrollbar-track {
    background: #5c525200;
  }

  .table-scroll::-webkit-scrollbar-thumb {
    background-color: #969696;
    border-radius: 10px;
    border: 3px solid #ffffff;
  }
</style>
