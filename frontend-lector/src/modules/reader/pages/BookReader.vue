<script setup lang="ts">
  import { onMounted, onUnmounted, ref } from 'vue'
  import BookReader from '../partials/Reader.vue'
  import store from '@/common/store'
  import { ReaderModeTypeEnum } from '@/common/store/models'


  const windowInnerHeight = ref(window.innerHeight)
  // DOM events
  const onWindowResize = () => (windowInnerHeight.value = window.innerHeight)
 
  const preventRightClick = (event: MouseEvent) => {
    event.preventDefault();
  };

  onMounted(() => {
    store.commit('setModeReadBook', ReaderModeTypeEnum.light)
    window.addEventListener('resize', onWindowResize)
    window.addEventListener('contextmenu', preventRightClick);
  })

  onUnmounted(() => {
    window.removeEventListener('resize', onWindowResize)
    window.removeEventListener('contextmenu', preventRightClick);
  })
</script>
<template>
  <BookReader
    :height="`${windowInnerHeight - 64}px`"
    translate="no"
  ></BookReader>
</template>
