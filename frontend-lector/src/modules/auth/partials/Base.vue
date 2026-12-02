<script setup lang="ts">
  import { onMounted, ref, useSlots } from 'vue'
  import repository from '../repository'
  import { Environment } from '@/common/services/environment'
  import ImagePreview from '@/common/ui/components/image/ImagePreview.vue'
  import { DomService } from '@/common/ui/services/dom'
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

      DomService.updateTabInfo({
        favicon: data.favicon,
        title: data.applicationName,
      })
    })
  }

  onMounted(() => {
    getAppInfo()
  })
</script>

<template>
  <main class="background">
    <div class="background relative flex h-full min-h-screen overflow-y-hidden">
      <!-- Content -->
      <div
        class="form-background m-auto h-[80%] w-full max-w-[30rem] md:w-1/2 lg:w-1/3"
      >
        <div class="relative flex flex-col">
          <div class="">
            <div
              class="mt-4 flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8"
            >
              <!-- Logo -->
              <ImagePreview
                :loading="loading"
                static
                shape-name="circle"
                :src="Environment.getStorageUrlExternal(logo!,false)!"
                class="h-16 w-16"
              ></ImagePreview>
            </div>
          </div>
          <div class="mb-12 px-10 py-8">
            <h1
              v-if="slots['title'] === undefined"
              :style="{ color: appNameColor }"
              class="mb-[3rem]"
            >
              <label class="leading-5 text-[#344563]"> Bienvenido a tu </label>
              <br />
              <label
                class="text-[1.7rem] font-bold leading-[52px] text-[#344563]"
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
</template>
<style>
  .background {
    /* background-image: linear-gradient(-20deg, #b721ff 0%, #21d4fd 100%); */
    background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' version='1.1' xmlns:xlink='http://www.w3.org/1999/xlink' xmlns:svgjs='http://svgjs.com/svgjs' width='1440' height='560' preserveAspectRatio='none' viewBox='0 0 1440 560'%3e%3cg mask='url(%26quot%3b%23SvgjsMask1015%26quot%3b)' fill='none'%3e%3crect width='1440' height='560' x='0' y='0' fill='rgba(255%2c 255%2c 255%2c 1)'%3e%3c/rect%3e%3cpath d='M860.41 58.12L883.9 58.12L883.9 81.61L860.41 81.61z' fill='rgba(5%2c 224%2c 20%2c 1)'%3e%3c/path%3e%3cpath d='M975.56 286.79 a12.78 12.78 0 1 0 25.56 0 a12.78 12.78 0 1 0 -25.56 0z' fill='rgba(5%2c 224%2c 20%2c 1)'%3e%3c/path%3e%3cpath d='M524.96 167.13L572.77 167.13L572.77 214.94L524.96 214.94z' fill='rgba(53%2c 99%2c 231%2c 1)'%3e%3c/path%3e%3cpath d='M1280.9 340.82a24.86 24.86 0 1 0 46.06 18.72z' fill='rgba(5%2c 224%2c 20%2c 1)'%3e%3c/path%3e%3cpath d='M955.32 298.35L967.75 298.35L967.75 310.78L955.32 310.78z' stroke='rgba(53%2c 99%2c 231%2c 1)'%3e%3c/path%3e%3cpath d='M462.61 340.53 a28.05 28.05 0 1 0 56.1 0 a28.05 28.05 0 1 0 -56.1 0z' stroke='rgba(53%2c 99%2c 231%2c 1)'%3e%3c/path%3e%3cpath d='M875.37 170.36 a9.13 9.13 0 1 0 18.26 0 a9.13 9.13 0 1 0 -18.26 0z' fill='rgba(53%2c 99%2c 231%2c 1)'%3e%3c/path%3e%3cpath d='M102.21 522.56L115.56 522.56L115.56 535.91L102.21 535.91z' fill='%23d3b714'%3e%3c/path%3e%3cpath d='M438.29 73.8 a46.59 46.59 0 1 0 93.18 0 a46.59 46.59 0 1 0 -93.18 0z' stroke='%23d3b714'%3e%3c/path%3e%3cpath d='M613.38 30.81 a6.15 6.15 0 1 0 12.3 0 a6.15 6.15 0 1 0 -12.3 0z' stroke='%23d3b714'%3e%3c/path%3e%3cpath d='M1277.82 247.96 a13.78 13.78 0 1 0 27.56 0 a13.78 13.78 0 1 0 -27.56 0z' stroke='rgba(5%2c 224%2c 20%2c 1)'%3e%3c/path%3e%3cpath d='M611.73 489.3 a40.76 40.76 0 1 0 81.52 0 a40.76 40.76 0 1 0 -81.52 0z' stroke='%23d3b714'%3e%3c/path%3e%3cpath d='M5.68 144.93L32.84 144.93L32.84 160.52L5.68 160.52z' fill='rgba(53%2c 99%2c 231%2c 1)'%3e%3c/path%3e%3cpath d='M1419.53 23.36L1448.74 23.36L1448.74 52.57L1419.53 52.57z' stroke='%23d3b714'%3e%3c/path%3e%3cpath d='M1381.48 284.22L1392.92 284.22L1392.92 295.66L1381.48 295.66z' stroke='rgba(53%2c 99%2c 231%2c 1)'%3e%3c/path%3e%3cpath d='M937.28 382.66L944.22 382.66L944.22 396.43L937.28 396.43z' fill='rgba(53%2c 99%2c 231%2c 1)'%3e%3c/path%3e%3cpath d='M249.35 514.2L254.16 514.2L254.16 544.23L249.35 544.23z' fill='rgba(5%2c 224%2c 20%2c 1)'%3e%3c/path%3e%3cpath d='M-30.87 205.92 a31.74 31.74 0 1 0 63.48 0 a31.74 31.74 0 1 0 -63.48 0z' fill='rgba(53%2c 99%2c 231%2c 1)'%3e%3c/path%3e%3cpath d='M1107.34 434.19L1158.74 434.19L1158.74 485.59L1107.34 485.59z' stroke='rgba(53%2c 99%2c 231%2c 1)'%3e%3c/path%3e%3cpath d='M440.21 478.94L447.8 478.94L447.8 486.53L440.21 486.53z' fill='%23d3b714'%3e%3c/path%3e%3cpath d='M273.14 492.09L282.34 492.09L282.34 530.11L273.14 530.11z' stroke='%23d3b714'%3e%3c/path%3e%3cpath d='M16.52 330.5L41.36 330.5L41.36 374.14L16.52 374.14z' fill='%23d3b714'%3e%3c/path%3e%3cpath d='M1380.81 149.17a53.53 53.53 0 1 0 103.25 28.32z' stroke='%23d3b714'%3e%3c/path%3e%3cpath d='M788.42 51.06a14.28 14.28 0 1 0 23.87-15.68z' fill='rgba(53%2c 99%2c 231%2c 1)'%3e%3c/path%3e%3cpath d='M97.96 169.75L143.18 169.75L143.18 214.97L97.96 214.97z' fill='%23d3b714'%3e%3c/path%3e%3cpath d='M379.33 212.23L400.02 212.23L400.02 246.71L379.33 246.71z' stroke='rgba(53%2c 99%2c 231%2c 1)'%3e%3c/path%3e%3cpath d='M1265.75 403.31L1268.18 403.31L1268.18 423.49L1265.75 423.49z' fill='%23d3b714'%3e%3c/path%3e%3cpath d='M125.46 123.13L125.92 123.13L125.92 123.59L125.46 123.59z' stroke='rgba(5%2c 224%2c 20%2c 1)'%3e%3c/path%3e%3cpath d='M582.52 13.12L596.85 13.12L596.85 27.45L582.52 27.45z' stroke='rgba(53%2c 99%2c 231%2c 1)'%3e%3c/path%3e%3cpath d='M922.66 292.09L952.41 292.09L952.41 302.88L922.66 302.88z' fill='%23d3b714'%3e%3c/path%3e%3cpath d='M1209.35 234.92 a52.11 52.11 0 1 0 104.22 0 a52.11 52.11 0 1 0 -104.22 0z' fill='rgba(5%2c 224%2c 20%2c 1)'%3e%3c/path%3e%3cpath d='M1271.78 130.14a36.43 36.43 0 1 0-49.17-53.77z' fill='%23d3b714'%3e%3c/path%3e%3cpath d='M958.97 388.67a32.54 32.54 0 1 0-53.5 37.05z' fill='rgba(53%2c 99%2c 231%2c 1)'%3e%3c/path%3e%3c/g%3e%3cdefs%3e%3cmask id='SvgjsMask1015'%3e%3crect width='1440' height='560' fill='white'%3e%3c/rect%3e%3c/mask%3e%3c/defs%3e%3c/svg%3e");
  }

  .form-background {
    /* From https://css.glass */
    background: rgba(255, 255, 255, 0.5);
    border-radius: 16px;
    box-shadow: 0 4px 30px rgba(0, 0, 0, 0.1);
    backdrop-filter: blur(5px);
    -webkit-backdrop-filter: blur(5px);
    border: 1px solid rgba(255, 255, 255, 0.3);
  }
</style>
