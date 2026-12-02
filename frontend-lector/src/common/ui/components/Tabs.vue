<script setup lang="ts">
  import { computed } from 'vue'

  const props = defineProps<{
    tabs: string[] | { label: string; disabled?: boolean }[]
    index: number
  }>()

  type Item = { label: string; disabled: boolean }

  const items = computed<Item[]>(() => {
    if (props.tabs.length === 0) {
      return []
    }

    const first = props.tabs[0]
    if (typeof first === 'string') {
      return (<string[]>props.tabs).map((tab) => ({
        label: tab,
        disabled: false,
      }))
    }

    return (<{ label: string; disabled?: boolean }[]>props.tabs).map((tab) => ({
      label: tab.label,
      disabled: tab.disabled ?? false,
    }))
  })

  const emit = defineEmits<{
    (e: 'selected', index: number): void
  }>()
</script>
<template>
  <div class="relative flex select-none overflow-x-auto bg-white">
    <div
      class="absolute bottom-0 left-0 right-0 h-px bg-slate-200"
      aria-hidden="true"
    ></div>
    <ul
      ref="el2"
      class="no-scrollbar relative -mx-4 flex flex-nowrap overflow-x-scroll text-sm font-medium sm:-mx-6 lg:-mx-8"
    >
      <li
        v-for="({ label, disabled }, i) in items"
        @click.stop="emit('selected', i)"
        :key="i"
        class="mr-6 first:pl-4 last:mr-0 last:pr-4 sm:first:pl-6 sm:last:pr-6 lg:first:pl-8 lg:last:pr-8"
        :class="!disabled ? 'cursor-pointer' : 'pointer-events-none opacity-50'"
      >
        <a
          class="block whitespace-nowrap py-1 font-bold transition-all duration-200"
          :class="[
            index === i
              ? 'border-b-2 border-[#0052CC] text-selected-color'
              : 'text-slate-500 hover:text-slate-600',
          ]"
        >
          {{ label }}
        </a>
      </li>
    </ul>
  </div>
</template>
