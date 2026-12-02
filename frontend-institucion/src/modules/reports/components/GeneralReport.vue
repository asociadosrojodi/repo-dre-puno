<script setup lang="ts">
  import Button from '@/common/ui/components/Button.vue'
  import { FormBuilder } from '@/common/ire-forms'
  import { onMounted, onUpdated, ref, watch } from 'vue'
  import Table from './Table.vue'
  import domain from '../domain'
  import ListLoader from '@/common/ui/components/ListLoader.vue'
  import Pagination3 from '@/common/ui/components/Pagination3.vue'
  import { toastError } from '@/common/ui/services/toast.service'
  import Dropdown from '@/common/ui/components/dropdown/Dropdown.vue'
  import DropdownContent from '@/common/ui/components/dropdown/DropdownContent.vue'
  import DropdownOption from '@/common/ui/components/dropdown/DropdownOption.vue'
  import jsPDF from 'jspdf'
  import autoTable from 'jspdf-autotable'
  import { Book } from '../models'

  const loading = ref<boolean>(true)
  const loadingDownload = ref<boolean>(false)

  const showDropdown = ref<boolean>(false)
  const career = ref<number>(0)
  const source = ref<number>(0)
  const list = ref<any[]>([])
  const page = ref<number>(0)
  const pageSize = ref<number>(0)
  const total = ref<number>(0)

  const columns = [
    { key: 'title', name: 'Título' },
    { key: 'authors', name: 'Autores' },
    { key: 'editorial', name: 'Editorial' },
    { key: 'numberEdition', name: 'Edición' },
    { key: 'isbn', name: 'ISBN' },
    { key: 'categoryName', name: 'Categoría' },
    { key: 'careers', name: 'Carreras' },
    // { key: 'source', name: 'Fuente' },
    { key: 'language', name: 'Idioma' },
    { key: 'date', name: 'Fecha' },
    { key: 'numberPages', name: 'Páginas' },
    { key: 'isBought', name: 'Comprado' },
  ]

  const getSelect = () => {
    domain
      .getCareers()
      .then((response) => {
        const data: any = response.data
        data.splice(0, 0, {
          label: 'Todas las carreras',
          value: 0,
        })
        form.fields.select.updateOptions({ options: data, index: 0 })
        formSource.fields.select.index = 0
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally()
  }

  const getReport = () => {
    loading.value = true
    domain
      .getBookReport(page.value, source.value, career.value)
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

  const form = FormBuilder.build2({
    fields: {
      select: {
        controlType: 'select',
        options: [],
        required: false,
        onValueChange: (value) => {
          if (value !== null) {
            career.value = value
            page.value = 0
          }
        },
      },
    },
  })

  const formSource = FormBuilder.build2({
    fields: {
      select: {
        controlType: 'select',
        options: [
          { label: 'Libros propios', value: 0 },
          { label: 'Libros asignados', value: 1 },
        ],
        required: false,
        onValueChange: (value) => {
          if (value !== null) {
            source.value = value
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

  const generatePDF = (data: Array<any>) => {
    const doc = new jsPDF({
      orientation: 'landscape',
    })

    const title = 'Reporte General'
    const pageWidth = doc.internal.pageSize.getWidth()
    const titleWidth = doc.getTextWidth(title)
    const titlePositionX = pageWidth / 2 - titleWidth / 2

    doc.text(title, titlePositionX, 20)

    autoTable(doc, {
      head: [columns.map((col) => col.name)],
      body: data.map((item) => columns.map((col) => item[col.key])),
      startY: 30,
      columnStyles: {
        4: {
          overflow: 'linebreak',
          cellWidth: 30,
        },
      },
      bodyStyles: {
        fontSize: 8,
      },
      headStyles: {
        fontSize: 10,
      },
    })

    doc.save('reporte_general.pdf')
  }

  const exportData = (type: 'xlsx' | 'pdf') => {
    handleDrodDownChange(false)
    loadingDownload.value = true

    if (type === 'xlsx') {
      domain
        .download(form.fields.select.value || 0, source.value)
        .finally(() => {
          loadingDownload.value = false
        })
    } else {
      domain
        .getBooksForDownload(source.value, career.value)
        .then((response) => {
          generatePDF(response.data)
        })
        .catch((error) => {
          toastError(error.message)
        })
        .finally(() => {
          loadingDownload.value = false
        })
    }
  }

  const handleDrodDownChange = (event: boolean) => {
    showDropdown.value = event
  }

  watch(career, () => {
    getReport()
  })

  watch(source, () => {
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
      <ire-form :controller="formSource"></ire-form>
      <ire-form :controller="form"></ire-form>
    </div>

    <div class="flex">
      <Dropdown
        class=""
        :from-right="true"
        :show="showDropdown"
        @change="handleDrodDownChange($event)"
      >
        <template #trigger>
          <Button
            text
            class="btn tooltip bg-indigo-500 text-white shadow-none hover:bg-slate-300 hover:text-black disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
            :disabled="loadingDownload || total === 0"
          >
            Exportar: <b>{{ total }}</b>
          </Button>
        </template>
        <DropdownContent class="min-w-44">
          <DropdownOption
            @click="exportData('xlsx')"
            description="Excel"
            class="hover:bg-slate-300"
          ></DropdownOption>
          <DropdownOption
            @click="exportData('pdf')"
            description="PDF"
            class="hover:bg-slate-300"
          ></DropdownOption>
        </DropdownContent>
      </Dropdown>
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
                <div class="text-left font-semibold">{{ col.name }}</div>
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

<style>
  .ire-table {
    box-shadow: 0 3px 6px rgba(0, 0, 0, 0.16), 0 3px 6px rgba(0, 0, 0, 0.23);
    max-height: 50vh;
  }

  .ire-table table th {
    background: #1e293b;
    position: sticky;
    color: white;
    top: 0;
  }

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
