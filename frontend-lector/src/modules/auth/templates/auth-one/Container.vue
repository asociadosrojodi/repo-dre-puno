<script setup lang="ts">
  import { onMounted, ref, useSlots } from 'vue'
  import store from '../../../../common/store'
  import BaseAuth from '../../partials/Main.vue'
  import ImagePreview from '@/common/ui/components/image/ImagePreview.vue'
  import { Environment } from '../../../../common/services/environment'

  const appName = ref('✨')
  const appNameColor = ref('black')

  const loading = ref(true)
  const logo = ref<string>()
  const banner = ref<string>()
  const supportEmails = ref<string[]>([])
  const emailsVisibility = ref<boolean>(false)

  const slots = useSlots()

  const getAppInfo = async () => {
    loading.value = false
    const data = ref(store.getters['getSettings'])

    const applicationName = data.value.applicationName
    logo.value = data.value.logo
    banner.value = data.value.banner
    supportEmails.value = data.value.supportEmails
    await new Promise((res) => setTimeout(res, 500))

    appName.value += '_'
    while (appName.value.length > 1) {
      await new Promise((res) => setTimeout(res, 25))
      appName.value = appName.value.slice(0, appName.value.length - 2) + '_'
    }

    let time = 100
    appNameColor.value = 'rgb(51 65 85)'
    for (let i = 1; i < applicationName.length; i++) {
      await new Promise((res) => setTimeout(res, time))
      time *= 0.9
      appName.value = applicationName.slice(0, i) + '_'
    }
    appNameColor.value = 'black'
    appName.value = applicationName
  }

  onMounted(() => {
    getAppInfo()
  })
</script>

<template>
  <BaseAuth>
    <main
      :style="`background-image: url('${Environment.getStorageUrlExternal(banner!, false)!}'); background-size: cover; background-position: center;`"
    >
      <div class="relative flex h-full min-h-screen overflow-y-hidden">
        <div
          class="form-background m-auto h-[80%] w-full max-w-[30rem] md:w-1/2 lg:w-1/3"
        >
          <div class="relative flex flex-col">
            <div>
              <div
                class="mt-4 flex h-16 items-center justify-between px-4 sm:px-6 lg:justify-center lg:px-8"
              >
                <ImagePreview
                  :loading="loading"
                  static
                  shape-name="circle"
                  :src="Environment.getStorageUrlExternal(logo!, false)!"
                  class="h-[4rem] w-[4rem] lg:h-[5rem] lg:w-[5rem]"
                ></ImagePreview>
              </div>
            </div>

            <div class="mb-12 px-6 py-4">
              <h1
                v-if="slots['title'] === undefined"
                :style="{ color: appNameColor }"
                class="mb-[1rem]"
              >
                <label class="leading-5 text-[#344563]">
                  Bienvenido a tu
                </label>
                <br />
                <label
                  class="text-[1.5rem] font-bold leading-[35px] text-[#344563] lg:text-[2rem] lg:leading-[52px]"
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
  </BaseAuth>
</template>
