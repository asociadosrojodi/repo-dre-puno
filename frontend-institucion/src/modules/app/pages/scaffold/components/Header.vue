<template>
  <header class="sticky top-0 z-30 border-b border-slate-200 bg-white">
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

          <!-- <router-link
            v-if="settings"
            class="ml-3 mt-1 hidden text-right text-2xl font-medium text-slate-600 lg:ml-0 lg:block lg:text-left"
            to="/"
          >
            {{ settings.applicationName }}
          </router-link> -->
        </div>

        <!-- Header: Right side -->
        <div class="flex items-center space-x-3">
          <!-- <button
            class="ml-3 flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 transition duration-150 hover:bg-slate-200"
            :class="{ 'bg-slate-200': searchModalOpen }"
            @click.stop="searchModalOpen = true"
            aria-controls="search-modal"
          >
            <span class="sr-only">Search</span>
            <svg
              class="h-4 w-4"
              viewBox="0 0 16 16"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                class="fill-current text-slate-500"
                d="M7 14c-3.86 0-7-3.14-7-7s3.14-7 7-7 7 3.14 7 7-3.14 7-7 7zM7 2C4.243 2 2 4.243 2 7s2.243 5 5 5 5-2.243 5-5-2.243-5-5-5z"
              />
              <path
                class="fill-current text-slate-400"
                d="M15.707 14.293L13.314 11.9a8.019 8.019 0 01-1.414 1.414l2.393 2.393a.997.997 0 001.414 0 .999.999 0 000-1.414z"
              />
            </svg>
          </button> -->
          <!-- <SearchModal
            id="search-modal"
            searchId="search"
            :modalOpen="searchModalOpen"
            @open-modal="searchModalOpen = true"
            @close-modal="searchModalOpen = false"
          /> -->

          <!-- <DropdownNotifications align="right" /> -->

          <!-- <Help align="right" /> -->

          <!-- Divider -->
          <hr class="h-6 w-px bg-slate-200" />
          <DropdownProfile align="right" />
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
  import { ref, computed } from 'vue'

  // import SearchModal from '@/common/ui/catalog/components/ModalSearch.vue'
  // import DropdownNotifications from './DropdownNotifications.vue'
  // import Help from '@/common/ui/catalog/components/DropdownHelp.vue'
  import DropdownProfile from './DropdownProfile.vue'
  import store from '@/common/store'

  // const props = defineProps(['sidebarOpen'])
  const props = defineProps<{
    sidebarOpen: boolean
  }>()

  const searchModalOpen = ref(false)
  const settings = computed(() => store.state.settings)
</script>
