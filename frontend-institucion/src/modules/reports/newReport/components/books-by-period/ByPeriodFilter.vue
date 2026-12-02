<script setup lang="ts">
  import { onMounted, ref, defineEmits } from 'vue';
  import Button from '@/common/ui/components/Button.vue';
  import Dropdown from '@/common/ui/components/dropdown/Dropdown.vue';
  import domain from '../../domain'
  import { toastError } from '@/common/ui/services/toast.service';
  import { Career, FilterStudentsReport } from '../../models';
  import MultipleSelect from '@/common/ui/components/MultipleSelect.vue';

  const show = ref(false);

  const filters = ref<{
    startDate: string | null,
    endDate: string | null
  }>({ startDate: null, endDate: null})
  const careers = ref<Career[]>([])
  const getSelect = () => {
    domain
      .getCareers()
      .then((response) => {
        const data: any = response.data
        careers.value = data
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally()
  }


  const emit = defineEmits<{
    (e: 'filter', filter: {
      startDate: string | null,
      endDate: string | null
    }): void
  }>()

  const applyFilters = () => {
    emit('filter', filters.value)
  }

  const resetFilter = (filterKey = 'career') => {
    filters.value = {
      startDate: null,
      endDate: null
    }
    emit('filter', filters.value)
  }
  onMounted(() => {})

</script>

<template>
  <Dropdown
    @change="show = !show"
    :show="show"
    :fromRight="true"
  >
    <template #trigger>
      <Button
      class="bg-white rounded-md btn-sm shadow-md"
      >
        <img src="/src/assets/svg/filter.svg">
      </Button>
    </template>
    <template #default>
      <div class="shadow-md text-center flex flex-row gap-2 bg-white rounded-lg w-[22rem] p-4 justify-center">
          <div class="w-full">
            <label class="text-center block mb-0 text-md font-medium text-gray-900 py-2">
              Filtras por fecha de visita
            </label>
            <div class="flex flex-col gap-2 py-3">
              <label class="text-left block mb-0 text-sm font-medium text-gray-900">
                Fecha de inicio
              </label>
              <div class="relative">
                <input type="date" 
                  v-model="filters.startDate"
                class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full ps-10 p-2.5" 
                >
              </div>
            </div>
            <div class="flex flex-col gap-2 py-3">
              <label class="text-left block mb-0 text-sm font-medium text-gray-900">
                Fecha de fin
              </label>
              <div class="relative">
                <input type="date" 
                 v-model="filters.endDate"
                class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full ps-10 p-2.5" 
                >
              </div>
            </div>
            <div class="flex flex-col gap-2 w-full">
              <Button
              class="bg-indigo-600 text-white rounded-md btn-sm shadow-md hover:bg-indigo-400 hover:text-white" 
                @click="applyFilters"
              >
                Aplicar filtros
              </Button>
            </div>
          </div>
        </div>
    </template>
  </Dropdown>
</template>
