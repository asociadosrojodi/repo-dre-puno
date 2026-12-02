<script setup lang="ts">
  import { ref } from 'vue'

  const props = defineProps<{
    tabs: string[]
  }>()

  // to snake_case
  const snakeCase = (str: string) =>
    str
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, (str) => str.toUpperCase())
      .split(' ')
      .join('_')
      .toLowerCase()


  const selected = ref<number>(0)
</script>
<template>
  <div>
    <!-- Start -->
    <div class="relative mb-8">
      <div
        class="absolute bottom-0 h-px w-full bg-slate-200"
        aria-hidden="true"
      ></div>
      <ul
        style="overflow: auto"
        class="relative -mx-4 flex flex-nowrap overflow-x-scroll text-sm font-medium sm:-mx-6 lg:-mx-8"
      >
        <li
          v-for="(item, index) in tabs"
          class="mr-6 my-4 first:pl-4 last:mr-0 last:pr-4 sm:first:pl-6 sm:last:pr-6 lg:first:pl-8 lg:last:pr-8"
        >
          <a
            @click="selected = index"
            :class="
              selected == index
                ? 'block whitespace-nowrap border-b-2 border-indigo-500 pb-3 text-indigo-500'
                : 'block whitespace-nowrap pb-3 text-slate-500 hover:text-slate-600'
            "
            :href="`#${snakeCase(item)}`"
            >{{ item }}</a
          >
        </li>
      </ul>
    </div>
    <!-- End -->
    <!-- tab content -->
    <div v-for="(item, index) in tabs">
      <div
        class="transition-all duration-500"
        v-if="selected == index"
      >
        <slot :name="'tabContent' + index"></slot>
      </div>
    </div>
  </div>
</template>
