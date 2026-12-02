<script setup lang="ts">
  defineProps<{
    index: number
    length: number
  }>()

  const emit = defineEmits<{
    (e: 'selected', index: number): void
  }>()
</script>

<template>
  <div class="flex justify-center">
    <nav
      class="flex"
      role="navigation"
      aria-label="Navigation"
    >
      <!-- v-if="length > 1" -->
      <div class="mr-2">
        <button
          class="inline-flex items-center justify-center rounded border border-slate-200 bg-white px-2.5 py-2 leading-5"
          :class="
            index > 1
              ? 'text-slate-600 shadow-sm hover:bg-indigo-500 hover:text-white'
              : 'pointer-events-none text-slate-300'
          "
          @click="emit('selected', 0)"
        >
          <span class="sr-only">Previous</span><wbr />
          <svg
            class="h-4 w-4 fill-current"
            viewBox="0 0 16 16"
          >
            <path d="M9.4 13.4l1.4-1.4-4-4 4-4-1.4-1.4L4 8z" />
          </svg>
        </button>
      </div>
      <ul class="inline-flex -space-x-px text-sm font-medium shadow-sm">
        <li v-for="(_, i) in new Array(length)">
          <a
            class="inline-flex items-center justify-center border border-slate-200 bg-white px-3.5 py-2 leading-5"
            :class="
              i === index
                ? 'pointer-events-none rounded-l text-indigo-500'
                : 'cursor-pointer text-slate-600 hover:bg-indigo-500 hover:text-white'
            "
            @click="emit('selected', i)"
          >
            {{ i + 1 }}
          </a>
        </li>
      </ul>
      <!-- v-if="length > 1" -->
      <div class="ml-2">
        <button
          class="inline-flex items-center justify-center rounded border border-slate-200 bg-white px-2.5 py-2 leading-5"
          :class="
            index < length - 1
              ? 'text-slate-600 shadow-sm hover:bg-indigo-500 hover:text-white'
              : 'pointer-events-none text-slate-300'
          "
          @click="emit('selected', length - 1)"
        >
          <span class="sr-only">Next</span><wbr />
          <svg
            class="h-4 w-4 fill-current"
            viewBox="0 0 16 16"
          >
            <path d="M6.6 13.4L5.2 12l4-4-4-4 1.4-1.4L12 8z" />
          </svg>
        </button>
      </div>
    </nav>
  </div>
</template>
