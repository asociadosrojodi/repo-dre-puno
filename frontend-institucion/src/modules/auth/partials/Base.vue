<script setup lang="ts">
  import { onMounted, ref, useSlots } from 'vue'
  import repository from '../repository'
  import { Environment } from '@/common/services/environment'
  import ImagePreview from '@/common/ui/components/image/ImagePreview.vue'
  import store from '@/common/store'

  const appName = ref('✨')
  const appNameColor = ref('black')

  const loading = ref(true)
  const logo = ref<string>()
  const banner = ref<string>()
  const supportEmails = ref<string[]>([])
  const emailsVisibility = ref<boolean>(false)

  const slots = useSlots()

  const getAppInfo = () => {
    repository.getAppName().then(async ({ data }) => {
      loading.value = false
      store.commit('setSettings', data)
      const applicationName = data.applicationName
      logo.value = data.logo
      banner.value = data.banner
      supportEmails.value = data.supportEmails
      await new Promise((res) => setTimeout(res, 500))

      // Clear
      appName.value += '_'
      while (appName.value.length > 1) {
        await new Promise((res) => setTimeout(res, 25))
        appName.value = appName.value.slice(0, appName.value.length - 2) + '_'
      }

      // Write
      let time = 100
      appNameColor.value = 'rgb(51 65 85)'
      for (let i = 1; i < applicationName.length; i++) {
        await new Promise((res) => setTimeout(res, time))
        time *= 0.9
        appName.value = applicationName.slice(0, i) + '_'
      }
      appNameColor.value = 'black'
      appName.value = applicationName
    })
  }

  onMounted(() => {
    getAppInfo()
  })
</script>

<template>
  <main class="bg-white">
    <div class="relative flex">
      <!-- Content -->
      <div class="w-full md:w-1/2 lg:w-1/3">
        <div class="relative flex h-full min-h-screen flex-col after:flex-1">
          <div class="lg:flex-1">
       
            <div class="relative flex m-auto h-[8rem] w-full my-4 justify-center" v-if="logo">
              <img
                class="m-0 h-full w-auto"
                :src="Environment.getStorageUrl(logo!)!"
                alt="logo-insititucion"
              />
            </div>
          </div>
          <div class="px-10 py-4 lg:py-8">
            <h1
              v-if="slots['title'] === undefined"
              :style="{ color: appNameColor }"
              class="mb-[2rem] lg:mb-[1.5rem]"
            >
              <label class="leading-5 text-[#344563]"> Bienvenido a tu </label>
              <br />
              <label
                class="text-[1.5rem] lg:text-[2rem] font-bold leading-[35px] lg:leading-[52px] text-[#344563]"
              >
                {{ appName }}
              </label>
            </h1>
            <h1
              v-else
              class="mb-6 text-2xl font-bold text-slate-800"
            >
              <slot name="title"></slot>
            </h1>

            <slot></slot>
          </div>
        </div>
      </div>

      <!-- Image -->
      <div
        class="absolute top-0 bottom-0 right-0 hidden md:block md:w-1/2 lg:w-2/3"
        aria-hidden="true"
      >
        <ImagePreview
          :loading="loading"
          static
          :src="Environment.getStorageUrl(banner!)!"
          class="h-full w-full object-cover object-center"
        ></ImagePreview>
        <img
          class="absolute top-1/4 left-0 ml-8 hidden -translate-x-1/3 lg:block"
          src="@/common/ui/catalog/images/auth-decoration.png"
          width="218"
          height="224"
          alt="Authentication decoration"
        />
      </div>
      <div
        v-if="supportEmails && supportEmails.length > 0"
        class="absolute bottom-2 right-2 flex"
        @mouseenter="emailsVisibility = true"
        @mouseleave="emailsVisibility = false"
      >
        <div
          v-if="emailsVisibility"
          class="speech-bubble mb-4 mr-4 flex flex-col rounded-md border border-zinc-200 bg-white py-2 px-4 font-sans text-[#344563] shadow-xl"
        >
          <div class="font-semibold">Correos de contacto</div>
          <a
            href="mailto: abc@example.com"
            class="cursor-pointer text-sm hover:text-[#0052CC] hover:underline"
            v-for="email in supportEmails"
            >{{ email }}</a
          >
        </div>
        <div
          class="mt-auto flex aspect-square h-10 cursor-pointer rounded-full border border-zinc-200 bg-white text-[#344563] shadow-xl hover:text-[#285ca8]"
        >
          <i class="bi bi-info my-auto mx-auto text-4xl leading-none"></i>
        </div>
      </div>
    </div>
  </main>
</template>
<style>
  .speech-bubble:after {
    content: '';
    position: absolute;
    right: 16%;
    bottom: 20%;
    border: 24px solid transparent;
    border-left-color: white;
    border-right: 0;
    border-bottom: 0;
  }
</style>
