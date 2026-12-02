<script setup lang="ts">
  import { computed } from 'vue'
  import instance from '@/common/services/local-storage'
  import PageLayout from '@/common/ui/components/layout/PageLayout.vue'
  import Main from './Dashboards/Main.vue'
  import { ref } from 'vue'

  const layout = ref(true)

  const settings = computed(() => {
    return instance.getObject('settings')
  })
</script>

<template>
  <PageLayout
    :border="false"
    translate="no"
    style="background: #f8f7fa"
  >
    <template #title>
      <div>Dashboard</div>
    </template>
    <!-- <template #actions>
      <div
        class="ml-2 flex select-none flex-row text-xl"
        translate="no"
      >
        <div
          @click="layout = true"
          :class="layout ? 'text-blue-400' : ''"
          class="cursor-pointer"
        >
          Libros Asignados
        </div>
        <div class="mx-2">|</div>
        <div
          @click="layout = false"
          :class="!layout ? 'text-blue-400' : ''"
          class="cursor-pointer"
        >
          Repositorio
        </div>
      </div>
    </template> -->
    <template #description>
      <div
        class="h-full w-full"
        translate="no"
      >
        <Main
          :templateLayout="false"
          translate="no"
        ></Main>
        <!-- <Main
          v-if="!layout"
          :templateLayout="layout"
          translate="no"
        ></Main>
        <Main
          v-else
          :templateLayout="layout"
          translate="no"
        ></Main> -->
      </div>
    </template>
  </PageLayout>
</template>
