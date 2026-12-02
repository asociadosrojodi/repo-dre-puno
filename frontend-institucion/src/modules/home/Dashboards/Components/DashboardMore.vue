<script setup lang="ts">
  import Pagination3 from '@/common/ui/components/Pagination3.vue'
  import { ref, watch } from 'vue'
  import domain from '../domain'
  import { DashboardDetailsRequestBody } from '../models'

  const props = defineProps<{
    open: boolean
    title: string
    value: string
    templateLayout: boolean
  }>()

  const emit = defineEmits<{
    (e: 'loading', loading: boolean): void
    (e: 'change', data:{id: number,name:string}): void
  }>()

  const body = ref<{ [key: string]: string | number }[]>([])
  const headers = ref<string[]>()
  const page = ref(0)
  const pageSize = ref(1)
  const total = ref(1)
  const loading = ref(false)

  const getDetails = () => {
    loading.value = true
    emit('loading', loading.value)
    domain
      .getDashboardMore(buildRequest(), props.templateLayout)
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
    }

    return requestBody
  }

  const change = (id: number,book:string) => {
    emit('change', {id:id,name:book})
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
          {{ title }}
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
              class="cursor-pointer even:bg-gray-50 hover:bg-blue-50"
              @click="change(Number(row.id),String(row.career) )"
            >
              <td
                v-for="value in Object.values(row).slice(
                  0,
                  Object.values(row).length - 1
                )"
                class="whitespace-nowrap px-2 py-3 first:pl-5 last:pr-5"
              >
                <div class="text-left"  style="text-wrap: wrap;">{{ value }}</div>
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
