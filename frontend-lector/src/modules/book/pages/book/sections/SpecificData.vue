<script setup lang="ts">
  import Tabs from '@/common/ui/components/Tabs.vue'
  import { toastError, toastSuccess } from '@/common/ui/services/toast.service'
  import { BookDetails, BookDetailsDTO } from '@/modules/book/models'
  import { onMounted, ref } from 'vue'

  const tab = ref<number>(0)
  const props = defineProps<{
    bookDetails?: BookDetailsDTO
  }>()

  const copyToClipboard = (quote: string) => {
    navigator.clipboard
      .writeText(quote)
      .then(() => {
        toastSuccess('¡Copiado!')
      })
      .catch(() => {
        toastError('No se copió al portapapeles')
      })
  }
</script>
<template>
  <div class="font-dm-sans">
    <div class="mb-7">
      <Tabs
        @selected="tab = $event"
        :tabs="
          ['Descripción', 'Esquema Dublin Core', 'Citar', 'Ediciones'].map(
            (tab, i) => ({
              label: tab,
            })
          )
        "
        :index="tab"
      ></Tabs>
    </div>
    <div
      :class="{ hidden: tab !== 0 }"
      class="text-base font-normal leading-6 text-[#6B778C]"
    >
      <div v-if="bookDetails?.lastEdition.dublinCore?.description">
        {{ bookDetails?.lastEdition.dublinCore.description }}
      </div>
      <div
        v-else
        class="text-center text-sm font-normal text-[#6B778C]"
      >
        Este libro no tiene descripcion
      </div>
    </div>

    <div
      :class="{ hidden: tab !== 1 }"
      class="mx-5"
    >
      <div class="mb-6 text-[#42526E]">
        <div class="mb-4 text-sm font-bold">Contenido</div>
        <div class="grid grid-cols-3 text-sm font-normal leading-6">
          <div class="mb-2">Título:</div>
          <div class="col-span-2">
            {{
              bookDetails?.lastEdition.dublinCore?.title
                ? bookDetails.lastEdition.dublinCore.title
                : '--'
            }}
          </div>
          <div class="mb-2">Materiales y palabras clave:</div>
          <div class="col-span-2">
            {{
              bookDetails?.lastEdition.dublinCore?.keywords
                ? bookDetails.lastEdition.dublinCore.keywords
                : '--'
            }}
          </div>
          <!-- <div>Descripción:</div>
          <div>{{ bookDetails?.dublin.description }}</div> -->
          <div class="mb-2">Fuente:</div>
          <div class="col-span-2">
            {{
              bookDetails?.lastEdition.dublinCore?.source
                ? bookDetails.lastEdition.dublinCore.source
                : '--'
            }}
          </div>
          <div class="mb-2">Idioma:</div>
          <div class="col-span-2">
            {{
              bookDetails?.lastEdition.dublinCore?.language
                ? bookDetails.lastEdition.dublinCore.language
                : '--'
            }}
          </div>
          <div class="mb-2">Relación:</div>
          <div class="col-span-2">
            {{
              bookDetails?.lastEdition.dublinCore?.relation
                ? bookDetails?.lastEdition.dublinCore.relation
                : '--'
            }}
          </div>
          <div class="mb-2">Cobertura:</div>
          <div class="col-span-2">
            {{
              bookDetails?.lastEdition.dublinCore?.coverage
                ? bookDetails?.lastEdition.dublinCore.coverage
                : '--'
            }}
          </div>
        </div>
      </div>
      <div class="mb-6 text-[#42526E]">
        <div class="mb-4 text-sm font-bold">Propiedad intelectual</div>
        <div class="grid grid-cols-3 text-sm font-normal leading-6">
          <div class="mb-2">Creador:</div>
          <div class="col-span-2">
            {{
              bookDetails?.lastEdition.dublinCore?.creator
                ? bookDetails?.lastEdition.dublinCore.creator
                : '--'
            }}
          </div>
          <div class="mb-2">Editor:</div>
          <div class="col-span-2">
            {{
              bookDetails?.lastEdition.dublinCore?.editor
                ? bookDetails?.lastEdition.dublinCore.editor
                : '--'
            }}
          </div>
          <div class="mb-2">Colaborador:</div>
          <div class="col-span-2">
            {{
              bookDetails?.lastEdition.dublinCore?.collaborator
                ? bookDetails?.lastEdition.dublinCore.collaborator
                : '--'
            }}
          </div>
          <div class="mb-2">Derechos:</div>
          <div class="col-span-2">
            {{
              bookDetails?.lastEdition.dublinCore?.rights
                ? bookDetails?.lastEdition.dublinCore.rights
                : '--'
            }}
          </div>
        </div>
      </div>
      <div class="text-[#42526E]">
        <div class="mb-4 text-sm font-bold">Instancaciación</div>
        <div class="grid grid-cols-3 text-sm font-normal leading-6">
          <div class="mb-2">Fecha:</div>
          <div class="col-span-2">
            {{
              bookDetails?.lastEdition.dublinCore?.date
                ? bookDetails?.lastEdition.dublinCore.date
                : '--'
            }}
          </div>
          <div class="mb-2">Tipo de recurso:</div>
          <div class="col-span-2">
            {{
              bookDetails?.lastEdition.dublinCore?.resourceType
                ? bookDetails?.lastEdition.dublinCore.resourceType
                : '--'
            }}
          </div>
          <div class="mb-2">Formato:</div>
          <div class="col-span-2">
            {{
              bookDetails?.lastEdition.dublinCore?.format
                ? bookDetails?.lastEdition.dublinCore.format
                : '--'
            }}
          </div>
          <div class="mb-2">Identificador del recurso:</div>
          <div class="col-span-2">
            {{
              bookDetails?.lastEdition.dublinCore?.idResource
                ? bookDetails?.lastEdition.dublinCore.idResource
                : '--'
            }}
          </div>
        </div>
      </div>
      <div></div>
    </div>
    <div
      :class="{ hidden: tab !== 2 }"
      class="mx-5"
    >
      <div
        v-if="
          bookDetails?.lastEdition.quotes &&
          bookDetails?.lastEdition.quotes.length != 0
        "
        class="flex flex-col"
      >
        <div
          v-for="quote in bookDetails?.lastEdition.quotes"
          class="mb-4 grid grid-cols-[2fr_3fr_0.5fr] sm:grid-cols-[1fr_5fr_0.5fr]"
        >
          <div class="my-auto font-bold leading-6 text-[#42526E]">
            {{ quote.format }}
          </div>
          <div class="text-sm font-normal leading-6 text-[#6B778C]">
            {{ quote.quote }}
          </div>
          <button
            @click="copyToClipboard(quote.quote)"
            class="text-lg text-[#42526E] hover:text-selected-color"
          >
            <i class="bi bi-clipboard2-fill"></i>
          </button>
        </div>
      </div>
      <div
        v-else
        class="text-center text-sm font-normal text-[#6B778C]"
      >
        No se encontraron citas disponibles
      </div>
    </div>
    <div
      :class="{ hidden: tab !== 3 }"
      class="mx-5"
    >
      <div v-if="bookDetails?.oldEditions.length !== 0">
        <div
          v-for="edition in bookDetails?.oldEditions"
          class="grid grid-cols-[1fr_10fr] text-sm font-normal leading-6 text-[#6B778C]"
        >
          <div>{{ edition.numberEdition }}</div>
          <div>{{ edition.isbn }}</div>
        </div>
      </div>
      <div
        v-else
        class="text-center text-sm font-normal text-[#6B778C]"
      >
        Este libro no tiene ediciones
      </div>
    </div>
  </div>
</template>
