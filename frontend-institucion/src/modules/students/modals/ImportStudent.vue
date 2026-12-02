<template>
  <ModalBasic
    :open="show"
    title="Importar lectores"
    :size="1"
    :loading="loading"
    :persistent="persistent"
    @close-modal="close(false)"
  >
    <div class="mx-4 mb-2">
      <Overlay :loader="loading"></Overlay>
      <ire-form
        class="hidden"
        :controller="form"
      ></ire-form>

      <div class="my-2 flex justify-between">
        <div>Archivo excel</div>
        <div>
          <Button @click="downloadTemplate()"> Descargar plantilla </Button>
        </div>
      </div>
      <DragNDrop
        @drop="handleFileDrop($event)"
        class=""
        v-slot="{ hoverFlag }"
      >
        <div
          class="h-full w-full rounded-xl bg-slate-200 p-9 text-sm"
          @click="exploreFile()"
        >
          <div
            v-if="!excelFile"
            class="flex h-full items-center justify-center rounded-xl border-2 border-dashed border-current p-9 text-center"
            :class="[hoverFlag ? 'text-indigo-500' : 'text-slate-600']"
          >
            <div>
              Arrastre su
              <br />
              archivo EXCEL aquí
            </div>
          </div>
          <div
            v-else
            class="flex h-full flex-col items-center justify-center"
          >
            <i class="bi bi-file-earmark-pdf-fill mb-1 text-4xl"></i>
            <div class="text-xs">
              {{
                excelFile.file.name.length < 22
                  ? excelFile.file.name
                  : excelFile.file.name.substring(0, 22 - 2) + '...'
              }}
            </div>
          </div>
        </div>
      </DragNDrop>

      <div
        class="sticky bottom-0 mt-4 border-t border-slate-200 bg-white px-5 py-4"
      >
        <div class="flex flex-wrap justify-end space-x-2">
          <Button @click="close(false)"> Cerrar </Button>
        </div>
      </div>
    </div>
  </ModalBasic>
</template>

<script setup lang="ts">
  import Button from '@/common/ui/components/Button.vue'
  import ModalBasic from '@/common/ui/components/ModalBasic.vue'
  import DragNDrop from '@/common/ui/components/drag-n-drop/DragNDrop.vue'
  import { skip } from 'rxjs'
  import { FormBuilder } from '@/common/ire-forms'
  import { toastError, toastSuccess } from '@/common/ui/services/toast.service'
  import { onMounted, ref, watch } from 'vue'
  import domain from '../domain'
  import Overlay from '@/common/ui/components/Overlay.vue'
  import { ImportResponse } from '../models'

  const props = defineProps<{
    show: boolean
    persistent: boolean
  }>()

  const loading = ref(false)

  const emit = defineEmits<{
    (e: 'close'): void
    (e: 'update'): void
    (e: 'imported', result: ImportResponse): void
  }>()

  const excelFile = ref<{
    id: number
    file: File
  }>()

  let excelEl: HTMLElement | null = null
  const form = FormBuilder.build2({
    fields: {
      excel: {
        controlType: 'fileInput',
        accept:
          '.csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel',
        onRender(el) {
          excelEl = el
        },
      },
    },
  })

  const handleFileDrop = (files: File[]) => {
    form.fields.excel.value = files[0]
  }

  const exploreFile = () => excelEl?.click()

  const initForm = () => {}

  const clearForm = () => {
    form.reset()
    loading.value = false
  }

  watch(
    () => props.show,
    (show) => {
      if (show) {
        initForm()
      } else {
        clearForm()
      }
    }
  )

  const importExcel = (file: File) => {
    loading.value = true
    domain
      .importStudents(file)
      .then((result) => {
        toastSuccess('Se ha guardado el archivo correctamente')
        emit('imported', result.data)
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally(() => {
        loading.value = false
      })
  }

  const close = (updateFlag?: boolean) => {
    emit('close')
    if (updateFlag) {
      emit('update')
    }
  }

  const downloadTemplate = () => {
    domain
      .downloadTemplate()
      .then((data) => {
        const base64 = data.data
        const link = document.createElement('a')
        link.href = `data:application/vnd.ms-excel;base64,${base64}`
        link.download = 'plantilla_lectores.xls'
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally(() => {})
  }

  onMounted(() => {
    form.fields.excel.valueChanges.pipe(skip(1)).subscribe((value) => {
      if (value) {
        if (excelFile.value === undefined) {
          importExcel(value)
        }
      }
    })
  })
</script>
