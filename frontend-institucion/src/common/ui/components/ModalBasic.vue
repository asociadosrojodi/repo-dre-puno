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
      ref="backdropEl"
      class="fixed inset-0 z-50 bg-slate-900 bg-opacity-30 transition-opacity"
      :class="{ hidden: !open }"
      :aria-hidden="!open"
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
    <!-- :class="{ hidden: !open }" -->
    <div
      :id="id"
      class="pointer-events-none fixed inset-0 z-50 my-4 flex items-center justify-center overflow-hidden px-4 sm:px-6"
      :class="[open ? 'fade-in' : 'fade-out']"
      role="dialog"
      aria-modal="true"
    >
      <div
        ref="contentEl"
        @scroll="handleScroll()"
        class="pointer-events-auto relative max-h-full w-full translate-x-0 overflow-auto rounded bg-white shadow-lg"
        :class="
          [
            size == 1 ? 'max-w-sm' : size == 2 ? 'max-w-xl' : 'max-w-4xl',
            loading ? 'overflow-y-hidden' : '',
          ].join(' ')
        "
      >
        <!-- Modal header -->
        <div
          class="px-5 py-3"
          :class="{ 'border-b border-slate-200': title }"
        >
          <div class="flex items-center justify-between">
            <div class="font-semibold text-slate-800">{{ title }}</div>
            <button
              class="text-slate-400 hover:text-slate-500"
              @click.stop="emit('close-modal')"
            >
              <div class="sr-only">Close</div>
              <svg class="h-4 w-4 fill-current">
                <path
                  d="M7.95 6.536l4.242-4.243a1 1 0 111.415 1.414L9.364 7.95l4.243 4.242a1 1 0 11-1.415 1.415L7.95 9.364l-4.243 4.243a1 1 0 01-1.414-1.415L6.536 7.95 2.293 3.707a1 1 0 011.414-1.414L7.95 6.536z"
                />
              </svg>
            </button>
          </div>
        </div>

        <slot></slot>

        <!-- Modal spinner -->
        <!-- class="absolute inset-0 z-20 flex items-center justify-center bg-white bg-opacity-80" -->
        <!-- :class="{ hidden: !loading }" -->
        <div
          class="fixed left-0 z-20 flex h-full w-full items-center justify-center bg-white bg-opacity-80"
          :class="[loading ? 'fade-in' : 'fade-out']"
          :style="{ top: scrollTop + 'px' }"
        >
          <slot
            v-if="slot.icon"
            name="icon"
          ></slot>
          <svg
            v-else
            class="h-8 w-8 shrink-0 animate-spin fill-current"
            style="color: #4e4ee6"
            viewBox="0 0 16 16"
          >
            <path
              d="M8 16a7.928 7.928 0 01-3.428-.77l.857-1.807A6.006 6.006 0 0014 8c0-3.309-2.691-6-6-6a6.006 6.006 0 00-5.422 8.572l-1.806.859A7.929 7.929 0 010 8c0-4.411 3.589-8 8-8s8 3.589 8 8-3.589 8-8 8z"
            ></path>
          </svg>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
  import { ref, onMounted, onUnmounted, useSlots } from 'vue'

  const slot = useSlots()
  const props = defineProps<{
    id?: string
    open: boolean
    title?: string
    size?: number
    loading?: boolean
    persistent?: boolean
  }>()

  const contentEl = ref<HTMLElement>()
  const backdropEl = ref<HTMLElement>()

  const emit = defineEmits(['close-modal'])

  // close on click outside
  const clickHandler = async ({ target }: MouseEvent) => {
    if (props.persistent) return
    const contentWasClicked = contentEl.value?.contains(<HTMLElement>target)
    const backdropWasClicked = backdropEl.value?.contains(<HTMLElement>target)
    if (props.open && !contentWasClicked && backdropWasClicked) {
      emit('close-modal')
    }
  }

  // close if the esc key is pressed
  const keyHandler = ({ key }: KeyboardEvent) => {
    if (props.persistent) return
    if (!props.open || key !== 'Escape') return
    emit('close-modal')
  }

  const scrollTop = ref(0)
  const handleScroll = () => {
    scrollTop.value = contentEl.value!.scrollTop
  }

  onMounted(() => {
    document.addEventListener('click', clickHandler)
    document.addEventListener('keydown', keyHandler)
  })

  onUnmounted(() => {
    document.removeEventListener('click', clickHandler)
    document.removeEventListener('keydown', keyHandler)
  })
</script>
