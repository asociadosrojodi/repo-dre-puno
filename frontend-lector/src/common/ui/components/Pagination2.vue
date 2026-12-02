<template>
  <slot />

  <nav
    class="flex justify-between py-2"
    role="navigation"
    aria-label="Navigation"
  >
    <div class="ml-2 flex-1">
      <Button
        text
        class="btn border-slate-200 bg-white text-indigo-500 hover:border-slate-300"
        :disabled="disablePrevious()"
        @click="getPage(pageRef - 1)"
        >&lt;-<span class="hidden sm:inline">&nbsp;Previous</span></Button
      >
    </div>
    <div class="grow text-center">
      <ul class="inline-flex -space-x-px text-sm font-medium">
        <li
          v-for="(item, index) in pages"
          :key="index"
          class="mx-1"
        >
          <Button
            text
            class="rounded-full border shadow-sm"
            :class="{
              '  border-slate-200 bg-white  text-indigo-500  hover:bg-indigo-500 hover:text-white':
                !active(item),
              '  bg-indigo-500  text-white hover:bg-indigo-400 hover:text-white':
                active(item),
            }"
            :disabled="active(item)"
            @click="getPage(item)"
          >
            <span class="m-1">
              {{ item }}
            </span>
          </Button>
        </li>
      </ul>
    </div>
    <div class="mr-2 flex-1 text-right">
      <Button
        text
        class="btn border-slate-200 bg-white text-indigo-500 hover:border-slate-300"
        :disabled="disableNext()"
        @click="getPage(pageRef + 1)"
        ><span class="hidden sm:inline">Next&nbsp;</span>-&gt;</Button
      >
    </div>
  </nav>
</template>

<script lang="ts" setup>
  import { computed, ref, onMounted, watch } from 'vue'
  import Button from '@/common/ui/components/Button.vue'

  const props = defineProps({
    list: Array as <T>() => T[],
    size: Number,
  })

  const pageRef = ref<number>(1)

  const emit = defineEmits<{
    <T>(e: 'filtered', list: Array<T>): void
  }>()

  const pages = computed(() => {
    const size = Math.ceil(props.list!.length / props.size!)
    return Array.from({ length: size }, (_, i) => i + 1)
  })

  const active = (page: number) => Number(pageRef.value) === Number(page)

  const disableNext = () => pageRef.value * props.size! >= props.list!.length

  const disablePrevious = () => pageRef.value - 1 < 1

  const getPage = (page: number) => {
    const filtered = props.list?.slice(
      (page - 1) * props.size!,
      (page - 1) * props.size! + props.size!
    )
    pageRef.value = page
    emit('filtered', filtered!)
  }

  watch(
    () => props.list,
    (value) => {
      if (value) getPage(pageRef.value)
    },
    { deep: true }
  )
  onMounted(() => {
    getPage(pageRef.value)
  })
</script>
