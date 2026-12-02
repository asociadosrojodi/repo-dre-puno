<template>
  <div
    v-if="dublinFlag != null && !loadingQuotes && !loadingOptions"
    class="flex min-h-[20rem] flex-col"
  >
    <div class="mb-5 flex flex-col rounded-lg border-2 p-4 sm:flex-row">
      <div
        ref="quoteOptions"
        class="flex flex-1 flex-row"
      >
        <div
          v-for="item in quotesFormat"
          :class="item.disabled ? 'opacity-50' : 'opacity-100'"
          class="mx-4 flex flex-row"
        >
          <input
            :disabled="item.disabled"
            class="my-auto"
            id="quote"
            type="checkbox"
            @click="addQuote(item.id, $event)"
          />
          <label
            class="my-auto ml-2"
            for="quote"
          >
            {{ item.format }}
          </label>
        </div>
      </div>
      <Button
        :disabled="!buttonEnabled || quotesFormat.length < 1"
        :loading="acceptState"
        @click="sendQuotes()"
      >
        Generar
      </Button>
    </div>
    <div class="flex w-full flex-col">
      <!-- header -->
      <div class="mb-2 flex flex-row border-b-2 font-semibold">
        <div class="flex-[1]">Formato</div>
        <div class="flex-[6]">Cita</div>
        <div class=""></div>
      </div>
      <!-- body -->
      <div
        v-if="generatedQuotes.length > 0"
        v-for="item in generatedQuotes"
        class="flex flex-row"
      >
        <div class="flex-[1]">{{ item.format }}</div>
        <div class="flex-[6]">{{ item.quote }}</div>
        <div>
          <Button
            @click="deleteQuote(item.id!, item.formatId)"
            class="aspect-square rounded-full bg-transparent"
            ><i class="bi bi-trash text-lg text-red-500"></i>
          </Button>
        </div>
      </div>
      <div
        v-if="generatedQuotes.length == 0"
        class="flex w-full"
      >
        <div class="mx-auto mt-5">No se han generado las citas</div>
      </div>
    </div>
  </div>
  <div
    v-if="dublinFlag == null"
    class="flex h-full w-full"
  >
    <div class="mx-auto my-auto">Llene el esquema Dublin Core primero</div>
  </div>
  <div
    :class="
      loadingQuotes || loadingOptions ? 'flex h-[40vh] w-[100%]' : 'hidden'
    "
  >
    <div class="my-auto mx-auto">
      <ListLoader
        :loading="loadingQuotes || loadingOptions"
        :errorMessage="errorMessage"
        @try="loadForm()"
      ></ListLoader>
    </div>
  </div>
</template>
<script setup lang="ts">
  import Button from '@/common/ui/components/Button.vue'
  import ListLoader from '@/common/ui/components/ListLoader.vue'
  import { CheckboxInput } from '@/common/ire-forms'
  import { toastError, toastHandle } from '@/common/ui/services/toast.service'
  import { filter } from 'rxjs'
  import { onMounted, ref } from 'vue'
  import domain from './domain'
  import { QuoteFormatDTO, SelectedQuoteDTO } from './models'

  const props = defineProps<{
    editionId: number
    dublinFlag: number | null
  }>()

  const quotesFormat = ref<QuoteFormatDTO[]>([])
  const generatedQuotes = ref<SelectedQuoteDTO[]>([])
  const selectedQuotes = ref<number[]>([])
  const quoteOptions = ref<HTMLElement | null>(null)
  const acceptState = ref<boolean>(false)
  const loadingQuotes = ref<boolean>(false)
  const loadingOptions = ref<boolean>(false)
  const errorMessage = ref<string | undefined>(undefined)
  const buttonEnabled = ref<boolean>(false)
  const emit = defineEmits(['quote-saved', 'update-estate'])

  const getOptions = () => {
    loadingOptions.value = true
    buttonEnabled.value = false
    domain
      .getQuotesFormat()
      .then((result) => {
        quotesFormat.value = result.data.map((quote) => {
          return { format: quote.format, id: quote.id, disabled: false }
        })
        buttonEnabled.value = true
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally(() => {
        loadingOptions.value = false
      })
  }

  const getGeneratesQuotes = () => {
    loadingQuotes.value = true
    domain
      .getGeneratedQuotes(props.editionId)
      .then((result) => {
        generatedQuotes.value = result.data
        console.log(generatedQuotes.value)
        filterQuotes()
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally(() => {
        loadingQuotes.value = false
      })
  }

  const filterQuotes = () => {
    generatedQuotes.value.forEach((generatedQ) => {
      quotesFormat.value.forEach((formatQ) => {
        if (generatedQ.formatId == formatQ.id) formatQ.disabled = true
      })
    })
  }

  const addQuote = (id: number, event: any) => {
    const checkBox = event.target

    if (checkBox.checked) {
      selectedQuotes.value.push(id)
    } else {
      selectedQuotes.value = selectedQuotes.value.filter(
        (element) => element != id
      )
    }
  }

  const deleteQuote = (quoteId: number, quoteFormatId: number) => {
    emit('update-estate', '')
    loadingQuotes.value = true
    domain
      .deleteGeneratedQuote(quoteId)
      .then((result) => {
        selectedQuotes.value = selectedQuotes.value.filter((value) => {
          return value != quoteFormatId
        })
        generatedQuotes.value = generatedQuotes.value.filter((value) => {
          return value.formatId != quoteFormatId
        })
        quotesFormat.value.map((value) => {
          if (value.id == quoteFormatId) value.disabled = false
        })

        emit('quote-saved', '')
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally(() => {
        emit('update-estate', '')
        loadingQuotes.value = false
      })
  }

  const sendQuotes = () => {
    emit('update-estate', '')
    acceptState.value = true
    loadingQuotes.value = true

    domain
      .sendQuotesId({
        editionId: props.editionId,
        formatsId: selectedQuotes.value,
      })
      .then((result) => {
        result.data.forEach((value) => {
          generatedQuotes.value.push(value)
          quotesFormat.value.forEach((quote) => {
            if (value.formatId == quote.id) quote.disabled = true
          })
        })
        // const checks = quoteOptions.value!.querySelectorAll('#quote')
        selectedQuotes.value = []
        acceptState.value = false
        // checks.forEach((value) => {
        //   ;(value as any).checked = false
        // })
        // selectedQuotes.value = []

        // acceptState.value = false
        emit('quote-saved', '')
      })
        .catch((error) => {
          toastError(error.message)
        })
      .finally(() => {
        emit('update-estate', '')
        loadingQuotes.value = false
      })
  }

  const loadForm = () => {
    getOptions()
    getGeneratesQuotes()
  }

  onMounted(() => {
    loadForm()
  })
</script>
