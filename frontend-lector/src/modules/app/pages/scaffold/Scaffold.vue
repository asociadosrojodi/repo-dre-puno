<template>
  <!-- Site header -->
  <Header
    :sidebarOpen="sidebarOpen"
    @toggle-sidebar="sidebarOpen = !sidebarOpen"
    translate="no"
  ></Header>
  <div class="flex h-[calc(100vh-4rem)] overflow-hidden">
    <!-- Sidebar -->
    <Sidebar
      :sidebarOpen="sidebarOpen"
      @close-sidebar="sidebarOpen = false"
    ></Sidebar>

    <!-- Content area -->
    <div
      ref="contentArea"
      class="relative flex h-[93vh] flex-1 flex-col overflow-y-auto overflow-x-hidden"
    >
      <main>
        <router-view />
      </main>

      <div
        v-if="supportEmails"
        class="group fixed bottom-12 right-6 flex cursor-pointer flex-col items-end"
      >
        <div
          class="relative hidden min-w-36 rounded-xl border-2 bg-white p-3 text-sm group-hover:block"
        >
          <div class="mb-2 leading-tight">Contacta con soporte:</div>
          <div
            v-for="(email, index) in supportEmails.admin"
            :key="index"
          >
            <a
              :href="`mailto:${email}?Subject=Ayuda%20en`"
              class="font-medium text-base-color hover:text-selected-color"
            >
              {{ email }}
            </a>
          </div>
          <div
            v-for="(email, index) in supportEmails.institution"
            :key="index"
          >
            <a
              :href="`mailto:${email}?Subject=Ayuda%20en`"
              class="font-medium text-base-color hover:text-selected-color"
            >
              {{ email }}
            </a>
          </div>
        </div>
        <i
          class="bi bi-question-circle-fill aspect-square h-[2.5rem] w-[2.5rem] text-[2.5rem] text-slate-600 opacity-50 group-hover:opacity-100"
        ></i>
      </div>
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
  import repository from '@/modules/auth/repository'
  import router from '@/router'
  import settingsDomain from '../../../settings/domain'

  /// Refs
  const sidebarOpen = ref(false)
  const contentArea = ref<HTMLElement | null>(null)
  const supportEmails = ref<{
    institution: string[]
    admin: string[]
  }>()

  const valid = ref<boolean>(false)

  const updateTabInfo = () => {
    const settings = store.getters['getSettings']

    if (settings) {
      DomService.updateTabInfo({
        favicon: settings.favicon,
        title: settings.applicationName,
      })
      // DomService.updateTitle(settings.value.applicationName)
    }
  }

  onMounted(() => {
    updateTabInfo()

    settingsDomain.getSupportEmails().then((result) => {
      supportEmails.value = result.data
    })
  })
</script>
