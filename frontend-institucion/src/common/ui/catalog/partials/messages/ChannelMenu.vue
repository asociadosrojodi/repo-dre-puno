<template>
  <div class="relative">
    <button
      ref="trigger"
      class="flex grow items-center truncate"
      aria-haspopup="true"
      @click.prevent="dropdownOpen = !dropdownOpen"
      :aria-expanded="dropdownOpen"
    >
      <img
        class="mr-2 h-8 w-8 rounded-full"
        src="../../images/user-avatar-32.png"
        width="32"
        height="32"
        alt="Group 01"
      />
      <div class="truncate">
        <span class="font-semibold text-slate-800">#Marketing</span>
      </div>
      <svg
        class="ml-1 h-3 w-3 shrink-0 fill-current text-slate-400"
        viewBox="0 0 12 12"
      >
        <path d="M5.9 11.4L.5 6l1.4-1.4 4 4 4-4L11.3 6z" />
      </svg>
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
        class="absolute top-full left-0 z-10 mt-1 min-w-60 origin-top-right overflow-hidden rounded border border-slate-200 bg-white py-1.5 shadow-lg"
      >
        <ul
          ref="dropdown"
          @focusin="dropdownOpen = true"
          @focusout="dropdownOpen = false"
        >
          <li>
            <a
              class="block py-1.5 px-3 text-sm font-medium text-slate-600 hover:text-slate-800"
              href="#0"
              @click="dropdownOpen = false"
            >
              <div class="flex items-center justify-between">
                <div class="flex grow items-center truncate">
                  <img
                    class="mr-2 h-7 w-7 rounded-full"
                    src="../../images/channel-01.png"
                    width="28"
                    height="28"
                    alt="Channel 01"
                  />
                  <div class="truncate">#Marketing</div>
                </div>
                <svg
                  class="ml-1 h-3 w-3 shrink-0 fill-current text-indigo-500"
                  viewBox="0 0 12 12"
                >
                  <path
                    d="M10.28 1.28L3.989 7.575 1.695 5.28A1 1 0 00.28 6.695l3 3a1 1 0 001.414 0l7-7A1 1 0 0010.28 1.28z"
                  />
                </svg>
              </div>
            </a>
          </li>
          <li>
            <a
              class="block py-1.5 px-3 text-sm font-medium text-slate-600 hover:text-slate-800"
              href="#0"
              @click="dropdownOpen = false"
            >
              <div class="flex items-center justify-between">
                <div class="flex grow items-center truncate">
                  <img
                    class="mr-2 h-7 w-7 rounded-full"
                    src="../../images/channel-02.png"
                    width="28"
                    height="28"
                    alt="Channel 02"
                  />
                  <div class="truncate">#Developing</div>
                </div>
              </div>
            </a>
          </li>
          <li>
            <a
              class="block py-1.5 px-3 text-sm font-medium text-slate-600 hover:text-slate-800"
              href="#0"
              @click="dropdownOpen = false"
            >
              <div class="flex items-center justify-between">
                <div class="flex grow items-center truncate">
                  <img
                    class="mr-2 h-7 w-7 rounded-full"
                    src="../../images/channel-03.png"
                    width="28"
                    height="28"
                    alt="Channel 03"
                  />
                  <div class="truncate">#ProductSupport</div>
                </div>
              </div>
            </a>
          </li>
        </ul>
      </div>
    </transition>
  </div>
</template>

<!-- <script>
  import { ref, onMounted, onUnmounted } from 'vue'

  export default {
    name: 'ChannelMenu',
    setup() {
      const dropdownOpen = ref(false)
      const trigger = ref(null)
      const dropdown = ref(null)

      // close on click outside
      const clickHandler = ({ target }) => {
        if (
          !dropdownOpen.value ||
          dropdown.value.contains(target) ||
          trigger.value.contains(target)
        )
          return
        dropdownOpen.value = false
      }

      // close if the esc key is pressed
      const keyHandler = ({ keyCode }) => {
        if (!dropdownOpen.value || keyCode !== 27) return
        dropdownOpen.value = false
      }

      onMounted(() => {
        document.addEventListener('click', clickHandler)
        document.addEventListener('keydown', keyHandler)
      })

      onUnmounted(() => {
        document.removeEventListener('click', clickHandler)
        document.removeEventListener('keydown', keyHandler)
      })

      return {
        dropdownOpen,
        trigger,
        dropdown,
      }
    },
  }
</script> -->

<script setup lang="ts">
  import { ref, onMounted, onUnmounted } from 'vue'

  const dropdownOpen = ref(false)
  const trigger = ref<HTMLElement | null>(null)
  const dropdown = ref<HTMLElement | null>(null)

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

  onMounted(() => {
    document.addEventListener('click', clickHandler)
    document.addEventListener('keydown', keyHandler)
  })

  onUnmounted(() => {
    document.removeEventListener('click', clickHandler)
    document.removeEventListener('keydown', keyHandler)
  })
</script>
