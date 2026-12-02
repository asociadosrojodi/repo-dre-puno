<script setup lang="ts">
  import { onMounted, ref, defineEmits, computed } from 'vue'
  import Button from '@/common/ui/components/Button.vue'
  import Dropdown from '@/common/ui/components/dropdown/Dropdown.vue'
  import domain from '../../domain'
  import { toastError } from '@/common/ui/services/toast.service'
  import { Career, FilterGeneralReport } from '../../models'
  import domainCategory from '../../utils/categories/domain'
  import MultipleSelect from '@/common/ui/components/MultipleSelect.vue'
  import { CategoryDTO, CategorySendDTO } from '../../utils/categories/models'

  const show = ref(false)
  const careerIds = ref<number[] | null>(null)
  const categoryIds = ref<CategorySendDTO[] | null>(null)
  const isBought = ref<boolean | null>(null)
  const careers = ref<Career[]>([])
  const categories = ref<CategoryDTO[]>([])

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

  const getCategories = () => {
    domainCategory
      .reportAllCategories()
      .then((response) => {
        const data = response.data
        categories.value = data
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally()
  }

  const handleSelect = (ids: number[] | null, key = 'career') => {
    if (key === 'categories') {
      var selectedCategories: { id: number; source: string }[] = []
      ids?.forEach((id) => {
        const category = categories.value.find(
          (category) => category.position === id
        )
        if (category) {
          selectedCategories.push({ id: category.id, source: category.source })
        }
      })
      categoryIds.value = selectedCategories
      return
    }
    careerIds.value = ids
  }

  const emit = defineEmits<{
    (e: 'filter', filter: FilterGeneralReport): void
  }>()

  const applyFilters = () => {
    emit('filter', {
      careerIds: careerIds.value,
      categoryIds: categoryIds.value,
      isBought: isBought.value,
    })
  }

  const resetFilter = (filterKey = 'career') => {
    if (filterKey === 'categories') {
      categoryIds.value = null
    }
    if (filterKey === 'career') {
      careerIds.value = null
    }
    if (filterKey === 'isBought') {
      isBought.value = null
    }
    emit('filter', {
      careerIds: careerIds.value,
      categoryIds: categoryIds.value,
      isBought: isBought.value,
    })
  }
  onMounted(() => {
    getSelect()
    getCategories()
  })
</script>

<template>
  <Dropdown
    @change="show = !show"
    :show="show"
    :fromRight="true"
  >
    <template #trigger>
      <Button class="btn-sm rounded-md bg-white shadow-md">
        <img src="/src/assets/svg/filter.svg" />
      </Button>
    </template>
    <template #default>
      <div
        class="flex w-[22rem] flex-row justify-center gap-2 rounded-lg bg-white p-4 text-center shadow-md"
      >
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
          <div class="flex flex-col gap-2 py-3">
            <MultipleSelect
              :options="categories"
              keyProp="position"
              labelKey="name"
              :title="'Filtrar por categorías'"
              :placeholder="'Seleccione una categoría'"
              @update:selectedIds="handleSelect($event, 'categories')"
              @reset="resetFilter('categories')"
            />
          </div>
          <div class="flex w-full flex-col gap-2">
            <Button
              class="btn-sm rounded-md bg-indigo-600 text-white shadow-md hover:bg-indigo-400 hover:text-white"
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
