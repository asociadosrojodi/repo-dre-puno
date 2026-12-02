<template>
  <div>
    <!-- Sidebar backdrop (mobile only) -->
    <div
      class="fixed inset-0 z-40 bg-[#00343f] bg-opacity-30 transition-opacity duration-200 lg:z-auto lg:hidden"
      :class="sidebarOpen ? 'opacity-100' : 'pointer-events-none opacity-0'"
      aria-hidden="true"
    ></div>
    <div
      id="sidebar"
      ref="sidebar"
      class="no-scrollbar absolute left-0 top-0 z-40 flex h-screen w-64 shrink-0 flex-col overflow-y-scroll bg-[#005262] p-4 transition-all duration-200 ease-in-out lg:static lg:left-auto lg:top-auto lg:w-20 lg:translate-x-0 lg:overflow-y-auto lg:sidebar-expanded:!w-64 2xl:!w-64"
      :class="sidebarOpen ? 'translate-x-0' : '-translate-x-64'"
    >
      <div class="flex justify-between lg:justify-center pr-3 sm:px-2">
        <button
          ref="trigger"
          class="text-slate-500 hover:text-slate-400 lg:hidden"
          @click.stop="$emit('close-sidebar')"
          aria-controls="sidebar"
          :aria-expanded="sidebarOpen"
        >
          <span class="sr-only">Close sidebar</span>
          <svg
            class="h-6 w-6 fill-current"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M10.7 18.7l1.4-1.4L7.8 13H20v-2H7.8l4.3-4.3-1.4-1.4L4 12z"
            />
          </svg>
        </button>
        <!-- Logo -->
        <router-link
          v-if="settings"
          class="h-12 w-12 lg:h-[5rem] lg:w-[5rem]"
          to="/"
        >
          <ImagePreview
            v-if="settings.logo"
            static
            shape-name="circle"
            class=""
            :src="getStorageUrl(settings.logo)!"
          ></ImagePreview>
          <SimpleAvatar
            v-else
            :name="settings.applicationName ?? 'App'"
          ></SimpleAvatar>
        </router-link>
      </div>

      <router-link
        class="mt-4 w-full hidden text-left text-xl font-medium text-white sidebar-expanded:block lg:hidden 2xl:block"
        to="/"
      >
        {{ settings?.applicationName ?? 'App' }}
      </router-link>

      <div class="mb-10"></div>

      <div class="space-y-8">
        <!-- MODULES -->
        <div
          v-for="lvl0Option in modules"
          :key="lvl0Option.id"
        >
          <h3 class="pl-3 text-xs font-semibold uppercase text-white">
            <span
              class="hidden w-6 text-center lg:block lg:sidebar-expanded:hidden 2xl:hidden"
              aria-hidden="true"
            >
              •••
            </span>
            <span class="lg:hidden lg:sidebar-expanded:block 2xl:block">
              {{ lvl0Option.name }}
            </span>
          </h3>
          <ul class="mt-3">
            <!-- LEVEL 1 OPTIONS -->
            <template v-for="lvl1Option in lvl0Option.options">
              <SidebarLinkGroup
                v-if="lvl1Option.show"
                v-slot="parentLink"
                :activeCondition="isOptionActive(lvl1Option)"
              >
                <router-link
                  class="block truncate transition duration-150 text-white"
                  :class="isOptionActive(lvl1Option) && 'hover:text-slate-200'"
                  :disabled="lvl1Option.nameUrl === null"
                  :to="{ name: lvl1Option.nameUrl ?? '' }"
                  @click.prevent="
                    sidebarExpanded
                      ? parentLink.handleClick()
                      : (sidebarExpanded = true)
                  "
                >
                  <div class="flex items-center justify-between">
                    <div class="flex items-center">
                      <!-- Icon -->
                      <!-- v-html="lvl1Option.icon" -->
                      <span
                        :class="isOptionActive(lvl1Option) && 'option-selected'"
                      >
                        <!-- Temporal icon -->
                        <!-- <svg
                          class="h-6 w-6 shrink-0"
                          viewBox="0 0 24 24"
                        >
                          <path
                            class="fill-current text-slate-600"
                            d="M8 1v2H3v19h18V3h-5V1h7v23H1V1z"
                          />
                          <path
                            class="fill-current text-slate-600"
                            d="M1 1h22v23H1z"
                          />
                          <path
                            class="fill-current text-slate-400"
                            d="M15 10.586L16.414 12 11 17.414 7.586 14 9 12.586l2 2zM5 0h14v4H5z"
                          />
                        </svg> -->
                        <i class="bi" :class="lvl1Option.icon ? lvl1Option.icon : 'bi-file-earmark-minus-fill'"></i>

                      </span>
                      <span
                        class="ml-3 text-sm font-medium duration-200 lg:opacity-0 lg:sidebar-expanded:opacity-100 2xl:opacity-100"
                      >
                        {{ lvl1Option.name }}
                      </span>
                    </div>
                    <!-- Colapsing state button -->
                    <div
                      v-if="lvl1Option.options && lvl1Option.options.length > 0"
                      class="ml-2 flex shrink-0"
                    >
                      <svg
                        class="ml-1 h-3 w-3 shrink-0 fill-current text-slate-400"
                        :class="parentLink.expanded && 'rotate-180'"
                        viewBox="0 0 12 12"
                      >
                        <path d="M5.9 11.4L.5 6l1.4-1.4 4 4 4-4L11.3 6z" />
                      </svg>
                    </div>
                  </div>
                </router-link>
                <div
                  v-if="lvl1Option.options && lvl1Option.options.length > 0"
                  class="lg:hidden lg:sidebar-expanded:block 2xl:block"
                >
                  <ul
                    class="mt-1 pl-9"
                    :class="!parentLink.expanded && 'hidden'"
                  >
                    <!-- LEVEL 2 OPTIONS -->
                    <template v-for="lv2Option in lvl1Option.options">
                      <router-link
                        v-if="lv2Option.show"
                        :to="{ name: lv2Option.nameUrl ?? '' }"
                        :disabled="lv2Option.nameUrl === null"
                        custom
                        v-slot="{ href, navigate, isExactActive }"
                      >
                        <li class="mb-1 last:mb-0">
                          <a
                            class="block truncate text-slate-400 transition duration-150 hover:text-slate-200"
                            :class="isExactActive && '!text-indigo-500'"
                            :href="href"
                            @click="navigate"
                          >
                            <span
                              class="text-sm font-medium duration-200 lg:opacity-0 lg:sidebar-expanded:opacity-100 2xl:opacity-100"
                            >
                              {{ lv2Option.name }}
                            </span>
                          </a>
                        </li>
                      </router-link>
                    </template>
                  </ul>
                </div>
              </SidebarLinkGroup>
            </template>
          </ul>
        </div>
      </div>

      <!-- Expand / collapse button -->
      <div class="mt-auto hidden justify-end pt-3 lg:inline-flex 2xl:hidden">
        <div class="px-3 py-2">
          <button @click.prevent="sidebarExpanded = !sidebarExpanded">
            <span class="sr-only">Expand / collapse sidebar</span>
            <svg
              class="h-6 w-6 fill-current sidebar-expanded:rotate-180"
              viewBox="0 0 24 24"
            >
              <path
                class="text-slate-400"
                d="M19.586 11l-5-5L16 4.586 23.414 12 16 19.414 14.586 18l5-5H7v-2z"
              />
              <path
                class="text-slate-600"
                d="M3 23H1V1h2z"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import store from '@/common/store'
  import { Module, Option } from '@/common/store/models'
  // import domain from '@/modules/chat/domain'
  import { computed } from '@vue/reactivity'
  import { ref, onMounted, onUnmounted, watch } from 'vue'
  import { useRouter } from 'vue-router'

  import SidebarLinkGroup from './SidebarLinkGroup.vue'
  import ImagePreview from '@/common/ui/components/image/ImagePreview.vue'
  import { getStorageUrl } from '@/common/services/environment'
  import SimpleAvatar from '@/common/ui/components/SimpleAvatar.vue'

  const props = defineProps({
    sidebarOpen: Boolean,
  })

  const emit = defineEmits(['close-sidebar'])

  const settings = computed(() => store.state.settings)

  const trigger = ref<HTMLElement | null>(null)
  const sidebar = ref<HTMLElement | null>(null)

  const storedSidebarExpanded = localStorage.getItem('sidebar-expanded')
  const sidebarExpanded = ref(storedSidebarExpanded === 'true')

  const lg = ref(false)
  const hideAppName = ref(true)

  watch(lg, () => calculateAppNameVisibility())
  watch(sidebarExpanded, () => calculateAppNameVisibility())
  watch(
    () => props.sidebarOpen,
    () => calculateAppNameVisibility()
  )

  // close on click outside
  const clickHandler = ({ target }: MouseEvent) => {
    if (!sidebar.value || !trigger.value) {
      return
    }
    if (
      !props.sidebarOpen ||
      sidebar.value.contains(target as Node) ||
      trigger.value.contains(target as Node)
    ) {
      return
    }
    emit('close-sidebar')
  }

  // close if the esc key is pressed
  const keyHandler = ({ key }: KeyboardEvent) => {
    if (!props.sidebarOpen || key !== 'Escape') {
      return
    }
    emit('close-sidebar')
  }

  const calculateAppNameVisibility = () => {
    lg.value = window.innerWidth > 1024
    hideAppName.value = lg.value ? !sidebarExpanded.value : !props.sidebarOpen
  }

  onMounted(() => {
    document.addEventListener('click', clickHandler)
    document.addEventListener('keydown', keyHandler)
    window.addEventListener('resize', calculateAppNameVisibility)
  })

  onUnmounted(() => {
    document.removeEventListener('click', clickHandler)
    document.removeEventListener('keydown', keyHandler)
    window.removeEventListener('resize', calculateAppNameVisibility)
  })

  watch(sidebarExpanded, () => {
    localStorage.setItem('sidebar-expanded', sidebarExpanded.value.toString())
    if (sidebarExpanded.value) {
      document.querySelector('body')!.classList.add('sidebar-expanded')
    } else {
      document.querySelector('body')!.classList.remove('sidebar-expanded')
    }
  })

  // Sidebar content
  const modules = computed<Module[] | null>(() => store.getters['getModules'])

  const router = useRouter()
  const currentRoute = router.currentRoute

  const isOptionActive = (option: Option): boolean => {
    const match = currentRoute.value.matched.some(
      ({ name }) => name === option.nameUrl
    )

    const childrenMatch =
      option.options?.some(({ nameUrl }) =>
        currentRoute.value.matched.some(({ name }) => name === nameUrl)
      ) ?? false

    return match || childrenMatch
  }

  // const getNotifications = async () => {
  //   const result = await domain.getNotifications()
  //   store.commit('setNotifications', result)
  // }
  // onMounted(async () => {
  //   getNotifications()
  // })
</script>
<style>
  .option-selected {
    filter: brightness(1.5);
  }
</style>
