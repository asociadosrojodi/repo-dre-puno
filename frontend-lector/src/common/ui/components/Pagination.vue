<template>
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
        @click="getPage(Number(info.page) - 1)"
        >&lt;-<span class="hidden sm:inline">&nbsp;Previous</span></Button
      >
    </div>
    <div class="grow text-center">
      <ul class="inline-flex -space-x-px text-sm font-medium">
        <li
          v-for="(item, index) in pages"
          :key="index"
        >
          <Button
            text
            class="mx-1 rounded-full border shadow-sm"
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
              {{ item + 1 }}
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
        @click="getPage(Number(info.page) + 1)"
        ><span class="hidden sm:inline">Next&nbsp;</span>-&gt;</Button
      >
    </div>
  </nav>
</template>

<script lang="ts" setup>
  // import { Pagination } from '@/modules/app/models'
  import { computed, PropType } from 'vue'
  import Button from '@/common/ui/components/Button.vue'
  const props = defineProps({
    info: {
      // type: Object as PropType<Pagination>,
      type: Object,
      required: true,
    },
  })

  const emit = defineEmits<{
    (e: 'change', page: number): void
  }>()

  const pages = computed(() => {
    const size = Math.ceil(props.info?.total / props.info?.pageSize)
    return Array.from({ length: size }, (_, i) => i)
  })

  const active = (page: number) => Number(props.info.page) === Number(page)

  const disableNext = () =>
    (Number(props.info.page) + 1) * props.info.pageSize >= props.info.total

  const disablePrevious = () => Number(props.info.page) - 1 < 0

  const getPage = (page: number) => emit('change', page)
</script>
