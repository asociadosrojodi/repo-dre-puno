<script setup lang="ts">
  import { ref, onMounted, onUnmounted } from 'vue'

  /// Props
  const props = defineProps({
    fromRight: {
      type: Boolean,
      default: false,
    },
    fromBottom: {
      type: Boolean,
      default: false,
    },
    show: {
      type: Boolean,
      default: false,
    },
  })

  /// Emits
  const emit = defineEmits<{
    (e: 'change', show: boolean): void
  }>()

  /// Refs
  const trigger = ref<HTMLElement | null>(null)
  const dropdown = ref<HTMLElement | null>(null)

  /// Events
  const clickHandler = ({ target }: MouseEvent) => {
    // close on click outside
    if (
      !props.show ||
      dropdown.value?.contains(target as Node) ||
      trigger.value?.contains(target as Node)
    )
      return
    emit('change', false)
  }

  // close if the esc key is pressed
  const keyHandler = ({ key }: KeyboardEvent) => {
    if (!props.show || key !== 'Escape') return
    emit('change', false)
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

<template>
  <div class="relative inline-flex">
    <div
      ref="trigger"
      aria-haspopup="true"
      :aria-expanded="show"
      @click.prevent="emit('change', !show)"
    >
      <slot name="trigger"></slot>
    </div>

    <transition
      enter-active-class="transition ease-out duration-200 transform"
      :enter-from-class="
        ['opacity-0', !fromRight ? '-translate-y-2' : 'translate-y-2'].join(' ')
      "
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition ease-out duration-200"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        ref="dropdown"
        v-show="show"
        class="absolute z-10"
        :class="
          [
            !fromRight ? 'left-0' : 'right-0',
            !fromBottom
              ? 'top-full origin-top-right'
              : 'bottom-full origin-bottom-right',
          ].join(' ')
        "
      >
        <slot></slot>
      </div>
    </transition>
  </div>
</template>
