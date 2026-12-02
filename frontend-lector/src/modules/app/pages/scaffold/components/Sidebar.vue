<template>
  <div>
    <!-- Sidebar backdrop (mobile only) -->
    <div
      class="fixed inset-0 z-40 bg-slate-900 bg-opacity-30 font-dm-sans transition-opacity duration-200 lg:z-auto lg:hidden"
      :class="sidebarOpen ? 'opacity-100' : 'pointer-events-none opacity-0'"
      aria-hidden="true"
    ></div>

    <!-- Sidebar -->
    <div
      id="sidebar"
      ref="sidebar"
      class="no-scrollbar absolute left-0 top-0 z-40 flex h-[100vh] w-64 shrink-0 flex-col overflow-y-scroll bg-[#FAFBFC] p-4 font-dm-sans transition-all duration-200 ease-in-out lg:static lg:left-auto lg:top-auto lg:h-[93.3vh] lg:w-20 lg:translate-x-0 lg:overflow-y-auto lg:sidebar-expanded:!w-64 2xl:!w-64"
      :class="sidebarOpen ? 'translate-x-0' : '-translate-x-64'"
    >
      <!-- Sidebar header -->
      <div class="flex justify-between pr-3 font-dm-sans sm:px-2 lg:mt-6">
        <!-- Close button -->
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
          class="my-auto h-10 w-10"
          to="/"
        >
          <ImagePreview
            v-if="logo"
            static
            shape-name="circle"
            class=""
            :src="logo"
          ></ImagePreview>
          <SimpleAvatar
            v-else
            :name="settings.applicationName ?? 'App'"
          ></SimpleAvatar>
        </router-link>
        <router-link
          class="my-auto ml-3 hidden w-full font-sans text-sm font-bold leading-4 text-[#42526E] sidebar-expanded:block lg:hidden 2xl:block"
          to="/"
        >
          {{ settings?.applicationName ?? 'App' }}
          <br />
          <label class="text-xs font-normal leading-4">{{ user.career }}</label>
        </router-link>
      </div>
      <div
        class="my-9 font-dm-sans after:absolute after:block after:h-[1px] after:w-[80%] after:bg-[#D9E1EE]"
      ></div>

      <div class="font-dm-sans">
        <!-- MODULES -->
        <div
          v-for="lvl0Option in modules"
          :key="lvl0Option.id"
        >
          <ul class="">
            <!-- LEVEL 1 OPTIONS -->
            <template
              class="text-base-color hover:text-selected-color"
              v-for="lvl1Option in lvl0Option.options"
            >
              <SidebarLinkGroup
                v-if="lvl1Option.show"
                v-slot="parentLink"
                :activeCondition="isOptionActive(lvl1Option)"
              >
                <template v-if="lvl1Option.id < 5">
                  <router-link
                    class="block truncate text-base-color transition duration-150 hover:text-selected-color"
                    :class="isOptionActive(lvl1Option) && 'text-selected-color'"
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
                        <span
                          :class="
                            isOptionActive(lvl1Option) && 'option-selected'
                          "
                        >
                          <i :class="`bi ${lvl1Option.icon}`"></i>
                        </span>
                        <span
                          class="ml-3 text-sm font-medium duration-200 lg:opacity-0 lg:sidebar-expanded:opacity-100 2xl:opacity-100"
                        >
                          {{ lvl1Option.name }}
                        </span>
                      </div>
                      <div
                        v-if="
                          lvl1Option.options && lvl1Option.options.length > 0
                        "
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
                </template>
                <template v-else>
                  <a
                    class="block truncate text-base-color transition duration-150 hover:text-selected-color"
                    :href="lvl1Option.nameUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <div class="flex items-center justify-between">
                      <div class="flex items-center">
                        <span
                          :class="
                            isOptionActive(lvl1Option) && 'option-selected'
                          "
                        >
                          <i :class="`bi ${lvl1Option.icon}`"></i>
                        </span>
                        <span
                          class="ml-3 text-sm font-medium duration-200 lg:opacity-0 lg:sidebar-expanded:opacity-100 2xl:opacity-100"
                        >
                          {{ lvl1Option.name }}
                        </span>
                      </div>
                      <div
                        v-if="
                          lvl1Option.options && lvl1Option.options.length > 0
                        "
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
                  </a>
                </template>
              </SidebarLinkGroup>
            </template>
          </ul>
        </div>
      </div>

      <!-- Expand / collapse button -->
      <div class="mt-auto mb-4 justify-end pt-3 font-dm-sans">
        <div class="flex flex-col px-3 py-2">
          <router-link
            class="items-center py-1 px-3 text-sm font-medium text-base-color hover:text-selected-color"
            :class="sidebarExpanded ? 'flex' : 'hidden'"
            to="/signout"
          >
            <div
              class="flex flex-row text-sm font-normal text-[#42526E] hover:text-selected-color"
            >
              <i class="bi bi-power text-base"></i>
              <div class="ml-4 block">Cerrar sesión</div>
            </div>
          </router-link>
          <button
            class="ml-auto"
            @click.prevent="sidebarExpanded = !sidebarExpanded"
          >
            <div
              class="hidden flex-row text-sm font-extrabold text-[#42526E] hover:text-selected-color lg:flex 2xl:hidden"
            >
              <i
                :class="!sidebarExpanded ? 'block' : 'hidden'"
                class="bi bi-box-arrow-in-right text-lg"
              ></i>
              <i
                :class="sidebarExpanded ? 'block' : 'hidden'"
                class="bi bi-box-arrow-in-left text-lg"
              ></i>
            </div>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import store from '@/common/store'
  import { Module, Option, User } from '@/common/store/models'
  // import domain from '@/modules/chat/domain'
  import { computed } from '@vue/reactivity'
  import { ref, onMounted, onUnmounted, watch } from 'vue'
  import { useRouter } from 'vue-router'

  import SidebarLinkGroup from './SidebarLinkGroup.vue'
  import ImagePreview from '@/common/ui/components/image/ImagePreview.vue'
  import SimpleAvatar from '@/common/ui/components/SimpleAvatar.vue'
  import { Environment } from '@/common/services/environment'

  const props = defineProps({
    sidebarOpen: Boolean,
  })

  const emit = defineEmits(['close-sidebar'])

  const user = computed<User>(() => store.state.user!)
  const logo = ref<string>('')

  const settings = computed(() => store.state.settings)

  const institution = computed(() => store.state.institution)

  const trigger = ref<HTMLElement | null>(null)
  const sidebar = ref<HTMLElement | null>(null)

  const storedSidebarExpanded = localStorage.getItem('sidebar-expanded')
  const sidebarExpanded = ref(false)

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
    sidebarExpanded.value =
      window.innerWidth > 1536 ? true : sidebarExpanded.value
  }

  onMounted(() => {
    document.addEventListener('click', clickHandler)
    document.addEventListener('keydown', keyHandler)
    window.addEventListener('resize', calculateAppNameVisibility)

    logo.value = Environment.getStorageUrlExternal(
      store.state.settings.favicon,
      false
    )!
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
</script>
<style>
  .option-selected {
    filter: brightness(1.5);
  }
</style>
