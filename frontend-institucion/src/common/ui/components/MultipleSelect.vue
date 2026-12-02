<template>
  <div class="flex justify-between items-end">
    <label class="text-xs font-semibold" for="filterCareers">
      {{ title }}
    </label>
    <span class="bg-indigo-500 rounded-lg p-1 text-xs leading-3 text-white m-0 relative"
      v-if="selectedOptions && selectedOptions.length > 0"
    >
      <button
        class="text-white text-xs bg-indigo-400 rounded-full p-0 absolute -top-[0.85rem] -right-[0.15rem] border border-white"
        @click.stop="resetFilter()"
      >
        <img src="/src/assets/svg/close.svg" class="h-4 w-4">
      </button>

      {{ selectedOptions.length }} seleeccionados
    </span>
  </div>

  <div class="relative w-full">
    <div
      class="border rounded-lg p-2 flex items-center cursor-pointer"
      @click="toggleDropdown"
      ref="trigger"
    >
      <span v-if="selectedOptions && selectedOptions.length" class="mr-2 text-xs">
        <span v-if="selectedOptions.length > 1">
          <span v-for="(option, index) in selectedOptions.slice(0, 1)">
            {{ option[labelKey] }}
            <span v-if="index < 1" class="text-gray-500">, </span>
          </span>
          <span class="text-gray-500"> +{{ selectedOptions.length - 1 }} more</span>
        </span>
        <span v-else>
          <span v-for="(option, index) in selectedOptions">
            {{ option[labelKey] }}
            <span v-if="index < selectedOptions.length - 1" class="text-gray-500">, </span>
          </span>
        </span>
      </span>
      <span v-else class="text-gray-500 text-xs">
        {{ placeholder }}
      </span>
      <svg class="w-5 h-5 ml-auto" fill="currentColor" viewBox="0 0 20 20">
        <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd"></path>
      </svg>
    </div>

    <div
      v-if="isOpen"
      class="absolute bg-white border rounded-lg shadow-lg w-full mt-2 z-10 max-h-60 overflow-auto"
       ref="dropdown"
    >
      <label class="p-2 hover:bg-gray-100 flex text-xs items-center">
        <input
          type="checkbox"
          @change="toggleSelectAll"
          :checked="isAllSelected"
          class="mr-2 rounded-md peer h-4 w-4 cursor-pointer transition-all appearance-none shadow hover:shadow-md border border-slate-300 checked:bg-indigo-600
            checked:hover:bg-indigo-600
            focus:checked:bg-indigo-600
          "
        />
        Seleccionar / Deseleccionar todos
      </label>

      <label
        v-for="(option, index) in options"
        :key="index"
        class=" p-2 hover:bg-gray-100 flex items-center text-xs"
      >
        <input
          type="checkbox"
          :value="option"
          :checked="selectedOptions !== null && selectedOptions.includes(option)"
          @change="toggleOption(option)"
          class="mr-2 rounded-md peer h-4 w-4 cursor-pointer transition-all appearance-none shadow hover:shadow-md border border-slate-300 checked:bg-indigo-600
            checked:hover:bg-indigo-600
            focus:checked:bg-indigo-600
          "
        />
       <span class="text-xs text-left"> {{ option[labelKey] }}</span>
      </label>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, defineProps, defineEmits, onUnmounted, onMounted } from 'vue';

const props = defineProps<{
  options: Array<{ [key: string]: any }>,
  keyProp: string,
  labelKey: string
  placeholder: string
  title: string
}>();

const emit = defineEmits<{
  (e: 'update:selectedIds', selectedIds: number[] | null): void;
  (e:'reset'): void;
}>();

const isOpen = ref(false);
const selectedOptions = ref<Array<{ [key: string]: any }>| null>(null);

const isAllSelected = computed(() => (selectedOptions.value !== null && selectedOptions.value.length === props.options.length));

function toggleDropdown() {
  
  isOpen.value = !isOpen.value;
}

function toggleSelectAll() {
  if (isAllSelected.value) {
    selectedOptions.value = [];
  } else {
    selectedOptions.value = [...props.options];
  }
  updateSelectedIds();
}

function toggleOption(option: { [key: string]: any }) {
  if (!selectedOptions.value) {
    selectedOptions.value = [];
  }
  const index = selectedOptions.value.findIndex(
    (selected) => selected[props.keyProp] === option[props.keyProp]
  );
  if (index === -1) {
    selectedOptions.value.push(option);
  } else {
    selectedOptions.value.splice(index, 1);
  }
  updateSelectedIds();
}
function updateSelectedIds() {
  if (!selectedOptions.value) {
    return;
  }
  const selectedIds = selectedOptions.value.map(option => option[props.keyProp]);
  emit('update:selectedIds', selectedIds);
}

const resetFilter = () => {
  selectedOptions.value = null;
  emit('reset');
}

const trigger = ref<HTMLElement | null>(null)
  const dropdown = ref<HTMLElement | null>(null)

  /// Events
  const clickHandler = ({ target }: MouseEvent) => {
    if (
      !isOpen.value ||
      dropdown.value?.contains(target as Node) ||
      trigger.value?.contains(target as Node)
    )
      return
    isOpen.value = false
  }

  const keyHandler = ({ key }: KeyboardEvent) => {
    if (!isOpen.value || key !== 'Escape') return
    isOpen.value = false
  }

  /// Hooks
  onMounted(() => {
    document.addEventListener('click', clickHandler)
    document.addEventListener('keydown', keyHandler)
  })

  onUnmounted(() => {
    document.removeEventListener('click', clickHandler)
    document.removeEventListener('keydown', keyHandler)
  })
</script>

<style scoped>

</style>
