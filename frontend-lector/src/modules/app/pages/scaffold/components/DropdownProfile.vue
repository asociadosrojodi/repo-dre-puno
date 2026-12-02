<script setup lang="ts">
  import store from '@/common/store'
  import { computed } from '@vue/reactivity'
  import { ref, onMounted, onUnmounted } from 'vue'
  // import UserAvatar from '../images/user-avatar-32.png'
  import { User } from '@/common/store/models'
  import Avatar from './Avatar.vue'
  import ImagePreview from '@/common/ui/components/image/ImagePreview.vue'

  /// Props
  const props = defineProps(['align'])

  /// Refs
  const dropdownOpen = ref(false)
  const trigger = ref<HTMLElement | null>(null)
  const dropdown = ref<HTMLElement | null>(null)

  const user = computed<User>(() => store.getters['getUser'])

  /// Hooks
  onMounted(() => {
    document.addEventListener('click', clickHandler)
    document.addEventListener('keydown', keyHandler)
  })

  onUnmounted(() => {
    document.removeEventListener('click', clickHandler)
    document.removeEventListener('keydown', keyHandler)
  })

  /// Methods
  // close on click outside
  const clickHandler = ({ target }: MouseEvent) => {
    if (
      !dropdownOpen.value ||
      dropdown.value?.contains(target as any) ||
      trigger.value?.contains(target as any)
    )
      return
    dropdownOpen.value = false
  }

  // close if the esc key is pressed
  const keyHandler = ({ key }: KeyboardEvent) => {
    if (!dropdownOpen.value || key !== 'Escape') return
    dropdownOpen.value = false
  }
</script>

<template>
  <div class="relative inline-flex">
    <button
      ref="trigger"
      class="group inline-flex items-center justify-center"
      aria-haspopup="true"
      @click.prevent="dropdownOpen = !dropdownOpen"
      :aria-expanded="dropdownOpen"
    >
      <Avatar class="text-[1rem]"></Avatar>

      <!-- <div class="flex items-center truncate">
        <span
          class="ml-2 truncate text-sm font-medium group-hover:text-slate-800"
        >
          {{ user.name.split(' ')[0] }}
        </span>
        <svg
          class="ml-1 h-3 w-3 shrink-0 fill-current text-slate-400"
          viewBox="0 0 12 12"
        >
          <path d="M5.9 11.4L.5 6l1.4-1.4 4 4 4-4L11.3 6z" />
        </svg>
      </div> -->
      <!-- <ImagePreview
        static
        shape-name="circle"
        class="h-10 w-10"
        src="https://images.pexels.com/photos/10528612/pexels-photo-10528612.jpeg"
      ></ImagePreview> -->
      <div class="ml-4 flex flex-col">
        <!-- <div class="text-sm font-normal leading-4 text-[#42526E]">
            {{ user.name.split(' ')[0] }}
        </div> -->
        <div class="text-xs font-normal leading-4 text-[#42526E]">
          {{ user.email }}
        </div>
      </div>
    </button>
    <transition
      enter-active-class="transition ease-out duration-200 transform"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition ease-out duration-200"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-show="dropdownOpen"
        class="absolute top-full z-10 mt-1 min-w-44 origin-top-right overflow-hidden rounded border border-slate-200 bg-white py-1.5 shadow-lg"
        :class="align === 'right' ? 'right-0' : 'left-0'"
      >
        <div class="mb-1 border-b border-slate-200 px-3 pt-0.5 pb-2">
          <div class="font-medium text-slate-800">
            {{ user.name }}
          </div>
          <!-- <div class="text-xs italic text-slate-500">
            {{ user.email }}
          </div> -->
        </div>
        <ul
          ref="dropdown"
          @focusin="dropdownOpen = true"
          @focusout="dropdownOpen = false"
        >
          <li>
            <router-link
              class="flex items-center py-1 px-3 text-sm font-medium text-base-color hover:text-selected-color"
              to="/profile"
              @click="dropdownOpen = false"
            >
              Perfil
            </router-link>
          </li>
          <li>
            <router-link
              class="flex items-center py-1 px-3 text-sm font-medium text-base-color hover:text-selected-color"
              to="/signout"
              @click="dropdownOpen = false"
            >
              Cerrar sesión
            </router-link>
          </li>
        </ul>
      </div>
    </transition>
  </div>
</template>
