<script setup lang="ts">
  import { useSlots } from 'vue'
  import Spinner from '../Spinner2.vue'

  const slots = useSlots()

  const props = defineProps({
    src: String,
    loading: {
      type: Boolean,
      default: false,
    },
    rounded: {
      type: Boolean,
      default: false,
    },
  })
</script>

<template>
  <div class="relative aspect-square w-full">
    <img
      v-if="src !== undefined"
      class="h-full w-full object-cover shadow-lg"
      :class="{ 'rounded-full': rounded }"
      :src="src"
      alt=""
    />
    <template v-else>
      <slot name="empty"></slot>
      <div
        v-if="!slots.empty"
        class="flex h-full w-full select-none flex-col content-center justify-center bg-slate-200"
        :class="{ 'rounded-full': rounded }"
      >
        <div
          v-if="!loading"
          class="text-center opacity-50"
        >
          No image
        </div>
      </div>
    </template>
    <div
      class="absolute top-0 left-0 h-full w-full"
      :class="{ 'rounded-full': rounded }"
    >
      <div
        class="flex h-full items-center justify-center bg-black bg-opacity-60 transition-all duration-200"
        :class="loading ? 'opacity-1' : 'opacity-0'"
      >
        <Spinner class="text-2xl text-white"></Spinner>
      </div>
    </div>
  </div>
</template>
