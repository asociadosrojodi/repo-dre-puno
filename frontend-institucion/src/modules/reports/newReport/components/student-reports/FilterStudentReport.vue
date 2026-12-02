<script setup lang="ts">
  import { onMounted, ref, defineEmits } from 'vue';
  import Button from '@/common/ui/components/Button.vue';
  import Dropdown from '@/common/ui/components/dropdown/Dropdown.vue';
  import domain from '../../domain'
  import { toastError } from '@/common/ui/services/toast.service';
  import { Career, FilterStudentsReport } from '../../models';
  import MultipleSelect from '@/common/ui/components/MultipleSelect.vue';

  const show = ref(false);
  const careerIds = ref<number[] | null>(null)
  const institutionIds = ref<number[] | null>(null)

  const careers = ref<Career[]>([])
  const institutions = ref<{
    label: string
    value: number
  }[]>([])
 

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

  const handleSelect = (ids: number[] | null,key = 'career') => {
    if (key === 'institution')  {
      institutionIds.value = ids
      return
    }
    careerIds.value = ids
  }

  const emit = defineEmits<{
    (e: 'filter', filter: FilterStudentsReport): void
  }>()

  const applyFilters = () => {
    emit('filter', { 
      careerIds: careerIds.value, 
    })
  }

  const resetFilter = (filterKey = 'career') => {
    if (filterKey === 'institution') {
      institutionIds.value = null
    }
    if (filterKey === 'career') {
      careerIds.value = null
    }
    emit('filter', { 
      careerIds: careerIds.value
    })
  }
  onMounted(() => {
    getSelect()
  })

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
            <div class="flex flex-col gap-2 py-3">
              <MultipleSelect
                :options="careers"
                keyProp="value"
                labelKey="label"
                :title="'Filtrar por carreras'"
                :placeholder="'Seleccione una carrera'"
                @update:selectedIds="handleSelect($event)"
                @reset="resetFilter()"
              />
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
