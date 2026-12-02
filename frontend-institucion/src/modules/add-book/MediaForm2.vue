<template>
  <div class="flex flex-wrap justify-center gap-8">
    <ire-form
      class="hidden"
      :controller="form"
    ></ire-form>
    <div>
      
      <div class="mb-2 text-center text-indigo-500">Libro en formato PDF</div> 
      <DragNDrop
        @drop="handlePdfDrop($event)"
        class="aspect-[3/4] w-[14rem]"
        v-slot="{ hoverFlag }"
      >
        <div
          class="h-[15rem] w-full rounded-xl bg-slate-200 p-6 text-sm"
          @click="explorePdf()"
        >
          <div
            v-if="!pdfFile"
            class="flex h-full items-center rounded-xl border-2 border-dashed border-current p-9 text-center"
            :class="[hoverFlag ? 'text-indigo-500' : 'text-slate-600']"
          >
            <div>
              Seleccione o arrastre 
              <br />
              el libro aquí.
              <br />
              <i class="bi bi-file-earmark-pdf-fill text-xl"></i>
            </div>
          </div>
          <div
            v-else
            class="flex h-full flex-col items-center justify-center"
          >
            <i class="bi bi-file-earmark-pdf-fill mb-1 text-4xl"></i>
            <div class="text-xs">
              {{
                pdfFile.file.name.length < 22
                  ? pdfFile.file.name
                  : pdfFile.file.name.substring(0, 22 - 2) + '...'
              }}
            </div>
          </div>
        </div>
      </DragNDrop>
    </div>
    <div>
      <div class="mb-2 text-center text-indigo-500">Imagen de portada</div>
      <DragNDrop
        @drop="handleImgDrop($event)"
        class="aspect-[3/4] w-[14rem]"
        v-slot="{ hoverFlag }"
      >
        <div
          class="h-[15rem] w-full"
          @click="exploreImg()"
        >
          <div
            v-if="!imgSrc"
            class="h-full w-full rounded-2xl bg-slate-200 p-6 text-sm"
          >
            <div
              class="flex h-full items-center rounded-2xl border-2 border-dashed border-current p-6 text-center"
              :class="[hoverFlag ? 'text-indigo-500' : 'text-slate-800']"
            >
              <div>
                Seleccione o arrastre la 
                <br />
                imagen de portada aquí.
                <br />
                <i class="bi bi-file-image-fill text-xl"></i>
              </div>
             
            </div>
          </div>
          <template v-else>
            <img
            class="h-full w-full rounded-2xl object-cover"
            :src="imgSrc"
          />
          
          </template>
        </div>
      </DragNDrop>
    </div>
  </div>
  <div
    class="sticky bottom-0 mt-4 border-t border-slate-200 bg-white px-5 py-4"
  >
    <div class="flex flex-wrap justify-end space-x-2">
      <Button @click="close()"> Cerrar </Button>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { onMounted, ref, watch } from 'vue'
  import Button from '@/common/ui/components/Button.vue'
  import domain from '../book/domain'
  import { toastError, toastSuccess } from '@/common/ui/services/toast.service'
  import { DomService } from '@/common/ui/services/dom'
  import DragNDrop from '@/common/ui/components/drag-n-drop/DragNDrop.vue'
  import { FormBuilder } from '@/common/ire-forms'
  import { skip } from 'rxjs'
  import * as pdfjsLib from 'pdfjs-dist';
  import 'pdfjs-dist/build/pdf.worker.entry';
import { convertImageToFile, fileToImage } from './utils/extract-book'

  const props = defineProps<{
    editionId: number
    file?: {
      id: number
      file: File
    },
    front?:string
  }>()

  const pdfFile = ref<{
    id: number
    file: File
  }>()

  watch(
    () => props.file,
    (file) => {
      if (!file) {
        // Clear component
        pdfFile.value = props.file
        console.log(pdfFile.value)
      }
    }
  )

  const imgSrc = ref<string>()

  let pdfEl: HTMLElement | null = null
  let imgEl: HTMLElement | null = null
  const form = FormBuilder.build2({
    fields: {
      pdf: {
        controlType: 'fileInput',
        accept: 'application/pdf',
        onRender(el) {
          pdfEl = el
        },
      },
      img: {
        controlType: 'fileInput',
        accept: 'image/jpeg,image/png',
        onRender(el) {
          imgEl = el
        },
      },
    },
  })

  const emit = defineEmits<{
    (e: 'update'): void
    (e: 'loadingChange', loading: boolean): void
    (e: 'percentageChange', percentage: number): void
    (e: 'close'): void
  }>()

  const close = () => {
    emit('close')
  }

  const explorePdf = () => pdfEl?.click()
  const exploreImg = () => imgEl?.click()

  // Methods
  const handlePdfDrop = (files: File[]) => {
    form.fields.pdf.value = files[0]
  }

  const handleImgDrop = (files: File[]) => {
    form.fields.img.value = files[0]
  }

  
  const updateFront = (fileId: number, file: File) => {
    emit('loadingChange', true)
    domain
      .updateFront(file, fileId)
      .then(async () => {
        toastSuccess('Se ha actualizado la portada correctamente')
        emit('update')
        imgSrc.value = (await DomService.fileToUrl(file)) as string
      })
        .catch((error) => {
          toastError(error.message)
        })
      .finally(() => {
        emit('loadingChange', false)
      })
  }

  const uploadFile = async (isNew: boolean, file: File) => {
    emit('loadingChange', true)
    emit('percentageChange', 0)
    let message

    const fileSize = file.size
    const fileChunks: Blob[] = []
    const megas = 10
    const chunkSize = megas * 1024 * 1024
    let currentChunk = 0
    let fileName = ''

    for (let start = 0; start < fileSize; start += chunkSize) {
      const chunk = file.slice(start, start + chunkSize)
      fileChunks.push(chunk)
    }

    const totalChunks = fileChunks.length
    while (currentChunk < totalChunks) {
      const chunk = fileChunks[currentChunk]

      const body = {
        chunk,
        editionId: props.editionId!.toString(),
        isNew,
        isDownloadable: 'false',
        totalChunks: totalChunks.toString(),
        currentChunk: currentChunk.toString(),
        fileExtension: file.name.split('.').pop(),
        fileName,
      }

      await domain
        .upload(body)
        .then((result) => {
          fileName = result.data.name
          message = result.message

          pdfFile.value = {
            id: result.data.id,
            file,
          }
        })
        .catch((error) => {
          toastError(error.message)
          return
        })
      currentChunk++

      const percentage = Math.floor((currentChunk / totalChunks) * 100)
      emit('percentageChange', percentage)
    }
    toastSuccess(message || '!Se ha cargado el archivo correctamente¡')
    // emit('update')
    emit('loadingChange', false)
  }

  onMounted(async () => {
    pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;
    pdfFile.value = props.file
    form.fields.pdf.valueChanges.pipe(skip(1)).subscribe(async (value) => {
      if (value) {
        imgSrc.value = await fileToImage(value)
        const nameImage = value.name.replace('.pdf', '.webp')
        const imageFile = convertImageToFile(imgSrc.value, nameImage)
        if (pdfFile.value === undefined) {
          await uploadFile(true, value)
        } else {
          await uploadFile(false, value)
        }
        updateFront(pdfFile.value!.id, imageFile)
      }
    })
    form.fields.img.valueChanges.pipe(skip(1)).subscribe((value) => {
      if (value) {
        updateFront(pdfFile.value!.id, value)
      }
    })

    if(props.front) {
      imgSrc.value = props.front
    }
  })
</script>
