<script setup lang="ts">
  import Button from './Button.vue'
  const props = withDefaults(defineProps<{
    index:number,
    length: number,
    info: {
      from: number,
      to: number,
      total: number,
    } | null,
    totalPage: number,
  }>(), {
    index: 0,
    length: 0,
    info: null,
    totalPage: 5,
  })
    

  const emit = defineEmits<{
    (e: 'selected', index: number): void
  }>()

  const pagination = (current: number, length: number, delta: number) => {
    var current = current,
      last = length,
      delta = delta,
      left = current - delta,
      right = current + delta + 1,
      range = [],
      rangeWithDots: Array<number> = [],
      l

    for (let i = 1; i <= last; i++) {
      if (i == 1 || i == last || (i >= left && i < right)) {
        range.push(i)
      }
    }

    for (let i of range) {
      if (l) {
        if (i - l === 2) {
          rangeWithDots.push(l + 1)
        } else if (i - l !== 1) {
          rangeWithDots.push(-1)
        }
      }
      rangeWithDots.push(i)
      l = i
    }

    return rangeWithDots
  }

  const pages = () => {
    const paginate = pagination(props.index!, props.length!, props.totalPage!)

    return paginate
  }
</script>

<template>
  <div class="flex justify-between flex-col lg:flex-row items-center bg-white rounded-md shadow-sm py-2 px-4">
    <div  v-if="props.info">
      <span class="text-xs pr-1 text-slate-500">Mostrando del</span>
      <span class="text-xs pr-1 text-slate-500 font-semibold">{{ props.info.from }}</span>
      <span class="text-xs pr-1 text-slate-500">al</span>
      <span class="text-xs pr-1 text-slate-500 font-semibold">{{ props.info.to  }}</span>
      <span class="text-xs pr-1 text-slate-500">de</span>
      <span class="text-xs pr-1 text-slate-500 font-semibold">{{ props.info.total }}</span>
      <span class="text-xs pr-1 text-slate-500">elementos</span>
    </div>
    <nav
      class="flex items-center"
      role="navigation"
      aria-label="Navigation"
    >
      <div class="mr-1.5">
        <button
          class="inline-flex items-center content-center justify-center rounded-lg border border-slate-200 bg-slate-200 px-2 py-1
            lg:px-3 lg:py-1.5 text-xs leading-5"
          :class="
            props.index! > 0
              ? 'text-slate-600 shadow-sm hover:bg-indigo-500 hover:text-white'
              : 'pointer-events-none text-slate-300'
          "
          @click="emit('selected', index! - 1)"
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
      <ul class="inline-flex -space-x-px  items-center text-sm font-medium shadow-sm">
        <li v-for="(page, i) in pages()">
          <Button
            class="mx-2"
            text
            disabled
            v-if="page === -1"
          >
            ...
          </Button>
          <a
            v-else
            class="inline-flex items-center justify-center border border-slate-200 rounded-lg mx-1 bg-slate-200 px-2 py-1
            lg:px-3 lg:py-1.5
              text-xs
            "
            :class="
              (page - 1) === props.index!
                ? 'pointer-events-none rounded-lg bg-indigo-500 text-white'
                : 'cursor-pointer text-slate-500 hover:bg-indigo-500 hover:text-white'
            "
            @click="emit('selected', page - 1)"
          >
            {{ page }}
          </a>
        </li>
      </ul>
      <div class="ml-1.5">
        <button
          class="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-slate-200 px-2 py-1
            lg:px-3 lg:py-1.5 text-xs leading-5"
          :class="
            props.index! != props.length! -1
              ? 'text-slate-600 shadow-sm hover:bg-indigo-500 hover:text-white'
              : 'pointer-events-none text-slate-300'
          "
          @click="emit('selected', index! + 1)"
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
