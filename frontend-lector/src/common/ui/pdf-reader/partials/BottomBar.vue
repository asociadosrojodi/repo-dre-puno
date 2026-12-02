<script setup lang="ts">
  import { watch, ref, computed, onMounted } from 'vue'
  import { PageCouple } from '../page-couple'
  import { on } from 'events'

  // Props
  const props = defineProps<{
    isPortrait: boolean
    currentPages?: PageCouple
    totalPages: number
  }>()

  // Refs
  const rangeEl = ref<HTMLInputElement>()
  const rangeValue = ref<number>()
  const rangeMax = ref<number>()

  const pagesLabel = computed(() => {
    if (pageNumWhileMousedown.value) return pageNumWhileMousedown.value
    if (!props.currentPages) return ''
    let label = props.currentPages.first.pageNum.toString()
    if (!props.isPortrait && props.currentPages.second?.pageNum) {
      label += ` - ${props.currentPages.second.pageNum}`
    }
    return label
  })
  const longerPagesLabel = computed(() => {
    const length = props.totalPages.toString().length
    const label = Array(length).fill('0').join('')
    if (props.isPortrait) {
      return label
    }
    return `${label} - ${props.totalPages}`
  })

  const pageNumWhileMousedown = ref<number>()

  // Emits
  const emit = defineEmits<{
    (e: 'back'): void
    (e: 'next'): void
    (e: 'rangeChange', value: number): void
    (e: 'showPageSelection'): void
  }>()

  // Watch
  watch(
    () => props.isPortrait,
    () => setup()
  )
  watch(
    () => props.currentPages,
    () => setup()
  )
  watch(
    () => props.totalPages,
    () => setup()
  )

  // Hooks
  onMounted(() => {
    setup()
  })

  // Methods
  const setup = () => {
    if (!props.currentPages) return
    if (props.isPortrait) {
      rangeValue.value = props.currentPages.first.pageNum
      rangeMax.value = props.totalPages
      return
    }
    const pageNum1 = props.currentPages.first.pageNum
    if (pageNum1 % 2 === 0) {
      emit('rangeChange', pageNum1 - 1)
      return
    }
    rangeValue.value = Math.ceil(pageNum1 / 2)
    rangeMax.value = Math.ceil(props.totalPages / 2)
  }

  // DOM events
  const onInput = (e: Event) => {
    rangeValue.value = +(<HTMLInputElement>e.target).value
    pageNumWhileMousedown.value = props.isPortrait
      ? rangeValue.value
      : rangeValue.value * 2 - 1
  }

  const onRangeRelease = () => {
    if (!pageNumWhileMousedown.value) return
    emit('rangeChange', pageNumWhileMousedown.value!)
    pageNumWhileMousedown.value = undefined
  }
</script>
<template>
  <div class="flex items-center bg-white px-4">
    <div class="flex flex-grow items-center"> 
      <input
        ref="rangeEl"
        type="range"
        :value="rangeValue"
        min="1"
        class="slider"
        :max="rangeMax"
        @input="onInput($event)"
        @mouseup="onRangeRelease"
        @touchend="onRangeRelease"
      />
    </div>
    <div class="w-2"></div>
    <button @click="emit('back')">
      <i class="bi bi-caret-left icon-button text-slate-700"></i>
    </button>
    <div class="flex flex-col justify-center text-sm text-slate-700">
      <div class="h-0 overflow-hidden opacity-0">
        <span class="font-semibold">{{ longerPagesLabel }}</span>
        <span class="mx-1">/</span>
        <span>{{ totalPages }}</span>
      </div>
      <div class="mx-auto flex cursor-default">
        <span
          class="cursor-pointer font-semibold"
          @click="emit('showPageSelection')"
        >
          {{ pagesLabel }}
        </span>
        <span class="px-1">/</span>
        <span>{{ totalPages }}</span>
      </div>
    </div>
    <button @click="emit('next')">
      <i class="bi bi-caret-right icon-button text-slate-700"></i>
    </button>
  </div>
</template>

<style>
  /* The slider itself */
  .slider {
    -webkit-appearance: none; /* Override default CSS styles */
    appearance: none;
    width: 100%; /* Full-width */
    height: 25px; /* Specified height */
    background: #d3d3d3; /* Grey background */
    outline: none; /* Remove outline */
    opacity: 0.7; /* Set transparency (for mouse-over effects on hover) */
    -webkit-transition: 0.2s; /* 0.2 seconds transition on hover */
    transition: opacity 0.2s;
  }

  /* Mouse-over effects */
  .slider:hover {
    opacity: 1; /* Fully shown on mouse-over */
    cursor: pointer;
  }

  /* The slider handle (use -webkit- (Chrome, Opera, Safari, Edge) and -moz- (Firefox) to override default look) */
  .slider::-webkit-slider-thumb {
    -webkit-appearance: none; /* Override default look */
    appearance: none;
    width: 1.75rem; /* Set a specific slider handle width */
    height: 1.75rem; /* Slider handle height */
    background: #04aa6d; /* Green background */
    cursor: pointer; /* Cursor on hover */
  }

  .slider::-moz-range-thumb {
    width: 1.75rem; /* Set a specific slider handle width */
    height: 1.75rem; /* Slider handle height */
    background: #04aa6d; /* Green background */
    cursor: pointer; /* Cursor on hover */
  }
</style>
