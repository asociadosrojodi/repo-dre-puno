<template>
  <div>
    <nav
      class="flex justify-between"
      role="navigation"
      aria-label="Navigation"
    >
      <div class="grow text-center">
        <ul class="inline-flex -space-x-px text-sm font-medium">
          <li
            class="cursor-pointer"
            v-for="(item, index) in visibleOptions"
            @click="changePage(item, index)"
          >
            <span
              :class="
                item.value
                  ? 'rounded-full border-slate-200 bg-indigo-500 text-white shadow-sm'
                  : 'border-transparent text-slate-600 hover:text-indigo-500'
              "
              class="inline-flex items-center justify-center border px-2 py-2 leading-5"
              ><span class="w-5">{{ item.label }}</span></span
            >
          </li>
          <li v-if="moreFlag">
            <span
              class="inline-flex items-center justify-center px-2 py-2 leading-5 text-slate-400"
              >…</span
            >
          </li>
        </ul>
      </div>
    </nav>
  </div>
</template>

<script setup lang="ts">
  // export default {
  //   name: 'PaginationNumeric2',
  // }

  import { onMounted, ref } from 'vue'

  const props = defineProps({
    totalElements: Number,
    pageElements: Number,
    actualPage: Number,
    itemsOnIndex: Number,
  })

  const pages = ref<number[]>()
  const visibleOptions = ref<{ label: number; value: boolean }[]>([])
  const countPages = ref<number>()
  const moreFlag = ref<boolean>(true)

  const fillArray = () => {
    visibleOptions.value = []
    const division = parseInt(`${props.itemsOnIndex! / 2}`)
    var start = props.actualPage! - division

    if (start <= 0) {
      start = 1
    } else {
      if (start + props.itemsOnIndex! >= countPages.value!) {
        moreFlag.value = false
        start = countPages.value! - props.itemsOnIndex!
      }
    }
    if (start + props.itemsOnIndex! >= countPages.value!) {
      moreFlag.value = false
    }
    for (
      let index = 0;
      index < props.itemsOnIndex! && index < countPages.value!;
      index++
    ) {
      if (start + index == props.actualPage) {
        visibleOptions.value.push({ label: start + index, value: true })
      } else {
        visibleOptions.value.push({ label: start + index, value: false })
      }
    }
  }

  const changePage = (
    element: { label: number; value: boolean },
    index: number
  ) => {
    emit('change-page', element.label)
    fillArray()
  }

  onMounted(() => {
    countPages.value = Math.ceil(props.totalElements! / props.pageElements!)
    fillArray()
  })

  const emit = defineEmits(['change-page'])
</script>
