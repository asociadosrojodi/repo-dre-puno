<template>
  <!-- Modal backdrop -->
  <transition
    enter-active-class="transition ease-out duration-200"
    enter-from-class="opacity-0"
    enter-to-class="opacity-100"
    leave-active-class="transition ease-out duration-100"
    leave-from-class="opacity-100"
    leave-to-class="opacity-0"
  >
    <div
      v-show="modalOpen"
      class="fixed inset-0 z-50 bg-slate-900 bg-opacity-30 transition-opacity"
      aria-hidden="true"
    ></div>
  </transition>
  <!-- Modal dialog -->
  <transition
    enter-active-class="transition ease-in-out duration-200"
    enter-from-class="opacity-0 translate-y-4"
    enter-to-class="opacity-100 translate-y-0"
    leave-active-class="transition ease-in-out duration-200"
    leave-from-class="opacity-100 translate-y-0"
    leave-to-class="opacity-0 translate-y-4"
  >
    <div
      v-show="modalOpen"
      :id="id"
      class="fixed inset-0 z-50 my-4 flex items-center justify-center overflow-hidden px-4 sm:px-6"
      role="dialog"
      aria-modal="true"
    >
      <div
        ref="modalContent"
        class="max-h-full w-full max-w-lg overflow-auto rounded bg-white shadow-lg"
      >
        <!-- <slot /> -->
        <div class="flex space-x-4 p-5">
          <!-- Icon -->
          <div
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
            :class="`bg-${color}-100`"
          >
            <svg
              class="h-4 w-4 shrink-0 fill-current"
              :class="`text-${color}-500`"
              viewBox="0 0 16 16"
            >
              <path :d="svg" />
            </svg>
          </div>
          <!-- Content -->
          <div class="flex-1">
            <!-- Modal header -->
            <div class="mb-2">
              <div class="text-lg font-semibold text-slate-800">
                {{ title }}
              </div>
            </div>
            <!-- Modal content -->
            <div class="mb-10 text-sm">
              <div class="space-y-2">
                <p>{{ message }}</p>
              </div>
            </div>
            <!-- Modal footer -->
            <div class="flex flex-wrap justify-end space-x-2">
              <!-- <button class="btn-sm border-slate-200 hover:border-slate-300 text-slate-600"
                @click.stop="print">Cancelar</button> -->
              <button
                @click.stop="emit('close-modal')"
                class="btn-sm text-white"
                :class="`bg-${color}-500 hover:bg-${color}-600`"
              >
                Aceptar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
  import { ref, onMounted, onUnmounted, watch } from 'vue'

  const title = ref<string>()
  const svg = ref<string>()
  const color = ref<string>()

  const props = defineProps({
    id: String,
    modalOpen: Boolean,
    message: String,
    type: Number,
  })

  watch(
    () => props.type,
    (newValue, oldValue) => {
      // console.log(newValue)
      setDefaultDialog()
    }
  )

  const modalContent = ref<HTMLElement>()

  // runtime
  const emit = defineEmits(['close-modal'])

  const clickHandler = ({ target }: MouseEvent) => {
    if (!props.modalOpen || modalContent.value?.contains(target as HTMLElement))
      return
    emit('close-modal')
  }

  // close if the esc key is pressed
  const keyHandler = ({ key }: KeyboardEvent) => {
    if (!props.modalOpen || key !== 'Escape') return
    emit('close-modal')
  }

  onMounted(() => {
    setDefaultDialog()
    document.addEventListener('click', clickHandler)
    document.addEventListener('keydown', keyHandler)
  })

  onUnmounted(() => {
    document.removeEventListener('click', clickHandler)
    document.removeEventListener('keydown', keyHandler)
  })

  const setDefaultDialog = () => {
    switch (props.type) {
      case 1:
        title.value = 'Exito'
        svg.value =
          'M10.28 1.28L3.989 7.575 1.695 5.28A1 1 0 00.28 6.695l3 3a1 1 0 001.414 0l7-7A1 1 0 0010.28 1.28z'
        color.value = 'emerald'
        break
      case 2:
        title.value = 'Error'
        svg.value =
          'M8 0C3.6 0 0 3.6 0 8s3.6 8 8 8 8-3.6 8-8-3.6-8-8-8zm0 12c-.6 0-1-.4-1-1s.4-1 1-1 1 .4 1 1-.4 1-1 1zm1-3H7V4h2v5z'
        color.value = 'rose'
        break
      case 3:
        title.value = 'Advertencia'
        svg.value =
          'M8 0C3.6 0 0 3.6 0 8s3.6 8 8 8 8-3.6 8-8-3.6-8-8-8zm0 12c-.6 0-1-.4-1-1s.4-1 1-1 1 .4 1 1-.4 1-1 1zm1-3H7V4h2v5z'
        color.value = 'amber'
        break
      default:
        title.value = 'Info'
        svg.value =
          'M8 0C3.6 0 0 3.6 0 8s3.6 8 8 8 8-3.6 8-8-3.6-8-8-8zm0 12c-.6 0-1-.4-1-1s.4-1 1-1 1 .4 1 1-.4 1-1 1zm1-3H7V4h2v5z'
        color.value = 'indigo'
        break
    }
  }
</script>
