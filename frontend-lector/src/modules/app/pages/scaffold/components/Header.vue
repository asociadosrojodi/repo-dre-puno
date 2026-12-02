<template>
  <header class="sticky top-0 z-30 border-b border-slate-200 bg-white lg:z-40">
    <div class="px-4 sm:px-6 lg:px-8">
      <div class="-mb-px flex h-16 items-center justify-between">
        <!-- Header: Left side -->
        <div class="flex">
          <!-- Hamburger button -->
          <button
            class="text-slate-500 hover:text-slate-600 lg:hidden"
            @click.stop="$emit('toggle-sidebar')"
            aria-controls="sidebar"
            :aria-expanded="sidebarOpen"
          >
            <span class="sr-only">Open sidebar</span>
            <svg
              class="h-6 w-6 fill-current"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect
                x="4"
                y="5"
                width="16"
                height="2"
              />
              <rect
                x="4"
                y="11"
                width="16"
                height="2"
              />
              <rect
                x="4"
                y="17"
                width="16"
                height="2"
              />
            </svg>
          </button>
          <router-link
            class="hidden flex-row lg:flex"
            to="/"
          >
            <!-- <i class="bi bi-kanban-fill text-3xl"></i>
             -->
            <ImagePreview
              static
              shape-name="circle"
              class="h-10 w-10"
              v-if="institution"
              :src="logo"
            />
            {{}}
            <label
              class="my-auto ml-2 font-sans text-xl font-bold leading-6 text-[#344563]"
              >{{ 'REPOSITORIO DRE - PUNO' }}</label
            >
          </router-link>

          <!-- <router-link
            v-if="settings"
            class="ml-3 mt-1 hidden text-right text-2xl font-medium text-slate-600 lg:ml-0 lg:block lg:text-left"
            to="/"
          >
            {{ settings.applicationName }}
          </router-link> -->
        </div>

        <!-- Header: Right side -->
        <div class="flex items-center space-x-3 lg:mr-16">
          <hr class="h-6 w-px bg-slate-200" />
          <DropdownProfile align="right" />
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
  import { ref, computed, onMounted } from 'vue'
  import DropdownProfile from './DropdownProfile.vue'
  import store from '@/common/store'
  import ImagePreview from '@/common/ui/components/image/ImagePreview.vue'
  import { Environment } from '@/common/services/environment'

  const props = defineProps<{
    sidebarOpen: boolean
  }>()

  const searchModalOpen = ref(false)
  const institution = computed(() => store.state.institution)
  const logo = ref<string>('')

  onMounted(() => {
    logo.value = Environment.getStorageUrlExternal(
      store.state.settings.favicon,
      false
    )!
  })
</script>
