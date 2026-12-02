<template>
  <div
    class="flex h-screen overflow-hidden"
    translate="no"
  >
    <!-- Sidebar -->
    <Sidebar
      :sidebarOpen="sidebarOpen"
      @close-sidebar="sidebarOpen = false"
      translate="no"
    ></Sidebar>

    <!-- Content area -->
    <div
      ref="contentArea"
      class="relative flex flex-1 flex-col overflow-y-auto overflow-x-hidden"
      translate="no"
      style="background: #F8F7FA;"
    >
      <!-- Site header -->
      <Header
        :sidebarOpen="sidebarOpen"
        @toggle-sidebar="sidebarOpen = !sidebarOpen"
        translate="no"
      ></Header>

      <main translate="no">
        <router-view translate="no" />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, onMounted, ref, watch } from 'vue'
  import store from '@/common/store'
  import Sidebar from './components/Sidebar.vue'
  import Header from './components/Header.vue'
  import { DomService } from '@/common/ui/services/dom'
  import { getStorageUrl } from '@/common/services/environment'

  /// Refs
  const sidebarOpen = ref(false)
  const contentArea = ref<HTMLElement | null>(null)
  const settings = computed(() => store.state.settings)

  const updateTabInfo = () => {
    if (settings.value) {
      DomService.updateTabInfo({
        favicon: settings.value.favicon
          ? getStorageUrl(settings.value.favicon)
          : null,
        title: settings.value.applicationName,
      })
    }
  }

  watch(settings, () => {
    updateTabInfo()
  })

  onMounted(() => {
    updateTabInfo()
  })
</script>
