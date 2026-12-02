<script setup lang="ts">
  import { onMounted, ref } from 'vue'
  import store from '../../../../common/store'
  import BaseAuth from '../../partials/Main.vue'

  const appName = ref('✨')
  const appNameColor = ref('black')

  const loading = ref(true)
  const logo = ref<string>()
  const banner = ref<string>()
  const supportEmails = ref<string[]>([])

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
    <main class="section-main background2">
      <div class="div-img">
        <div class="div-bienvenida">
          <h2 class="h2-bienvenida">Bienvenido a tu Repositorio Virtual</h2>
        </div>

        <img
          src="@/assets/libro.png"
          alt="logo-biblioteca"
          class="img-logo"
        />
        <h2
          class="text-[1.5rem] font-bold leading-[35px] lg:text-[2rem] lg:leading-[40px]"
        >
          {{ appName }}
        </h2>
      </div>

      <slot></slot>

      <div class="div-ayuda">
        <div class="soporte-button">
          <div class="info-icon"></div>
        </div>

        <div class="contacto-container">
          <div class="correo">
            <p class="p-soporte">¿Tienes algún problema?</p>
          </div>

          <div class="correo">
            <template v-for="email in supportEmails">
              <p class="p-soporte">
                <a href="mailto:{{ email }}">
                  {{ email }}
                </a>
              </p>
            </template>
          </div>
        </div>
      </div>
    </main>
  </BaseAuth>
</template>

<style>
  .section-main {
    display: flex;
    flex-direction: row;
    justify-content: center;
    align-items: center;
    align-content: center;
    flex-wrap: wrap;
    width: 100%;
    height: 100%;
  }

  .div-img {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    align-content: center;
    flex-wrap: wrap;
    background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' version='1.1' xmlns:xlink='http://www.w3.org/1999/xlink' xmlns:svgjs='http://svgjs.dev/svgjs' width='683' height='657' preserveAspectRatio='none' viewBox='0 0 683 657'%3e%3cg mask='url(%26quot%3b%23SvgjsMask1008%26quot%3b)' fill='none'%3e%3crect width='683' height='657' x='0' y='0' fill='url(%26quot%3b%23SvgjsLinearGradient1009%26quot%3b)'%3e%3c/rect%3e%3cuse xlink:href='%23SvgjsPath1010' x='30' y='30' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='30' y='90' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1011' x='30' y='150' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1012' x='30' y='210' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1011' x='30' y='270' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1011' x='30' y='330' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='30' y='390' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1013' x='30' y='450' stroke='rgba(52%2c 98%2c 230%2c 1)' stroke-width='3'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1014' x='30' y='510' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1014' x='30' y='570' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1015' x='30' y='630' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1011' x='90' y='30' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1012' x='90' y='90' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1012' x='90' y='150' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='90' y='210' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='90' y='270' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1012' x='90' y='330' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1012' x='90' y='390' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1012' x='90' y='450' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1011' x='90' y='510' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='90' y='570' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1012' x='90' y='630' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='150' y='30' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1012' x='150' y='90' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='150' y='150' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='150' y='210' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1014' x='150' y='270' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='150' y='330' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='150' y='390' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1014' x='150' y='450' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1012' x='150' y='510' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='150' y='570' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1012' x='150' y='630' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1012' x='210' y='30' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1012' x='210' y='90' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1015' x='210' y='150' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1012' x='210' y='210' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1011' x='210' y='270' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='210' y='330' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1013' x='210' y='390' stroke='rgba(52%2c 98%2c 230%2c 1)' stroke-width='3'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='210' y='450' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='210' y='510' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1012' x='210' y='570' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1011' x='210' y='630' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1014' x='270' y='30' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1015' x='270' y='90' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='270' y='150' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1014' x='270' y='210' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='270' y='270' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='270' y='330' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1015' x='270' y='390' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1012' x='270' y='450' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1011' x='270' y='510' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='270' y='570' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1014' x='270' y='630' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1014' x='330' y='30' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='330' y='90' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='330' y='150' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='330' y='210' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1015' x='330' y='270' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1012' x='330' y='330' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='330' y='390' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='330' y='450' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1014' x='330' y='510' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='330' y='570' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1012' x='330' y='630' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='390' y='30' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1012' x='390' y='90' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1014' x='390' y='150' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1011' x='390' y='210' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='390' y='270' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1013' x='390' y='330' stroke='rgba(52%2c 98%2c 230%2c 1)' stroke-width='3'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1015' x='390' y='390' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1015' x='390' y='450' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1015' x='390' y='510' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1012' x='390' y='570' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1015' x='390' y='630' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1015' x='450' y='30' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='450' y='90' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1011' x='450' y='150' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='450' y='210' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1011' x='450' y='270' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1014' x='450' y='330' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1012' x='450' y='390' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1011' x='450' y='450' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1015' x='450' y='510' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1015' x='450' y='570' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1015' x='450' y='630' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='510' y='30' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1011' x='510' y='90' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1012' x='510' y='150' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1012' x='510' y='210' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='510' y='270' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='510' y='330' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1015' x='510' y='390' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1012' x='510' y='450' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='510' y='510' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='510' y='570' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1015' x='510' y='630' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='570' y='30' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1013' x='570' y='90' stroke='rgba(52%2c 98%2c 230%2c 1)' stroke-width='3'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1011' x='570' y='150' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1011' x='570' y='210' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1013' x='570' y='270' stroke='rgba(52%2c 98%2c 230%2c 1)' stroke-width='3'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1011' x='570' y='330' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1012' x='570' y='390' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1014' x='570' y='450' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='570' y='510' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1012' x='570' y='570' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='570' y='630' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1012' x='630' y='30' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1014' x='630' y='90' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1014' x='630' y='150' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1012' x='630' y='210' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='630' y='270' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1011' x='630' y='330' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1011' x='630' y='390' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1013' x='630' y='450' stroke='rgba(52%2c 98%2c 230%2c 1)' stroke-width='3'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1013' x='630' y='510' stroke='rgba(52%2c 98%2c 230%2c 1)' stroke-width='3'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1014' x='630' y='570' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='630' y='630' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='690' y='30' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1012' x='690' y='90' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='690' y='150' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1013' x='690' y='210' stroke='rgba(52%2c 98%2c 230%2c 1)' stroke-width='3'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='690' y='270' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1014' x='690' y='330' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1010' x='690' y='390' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1015' x='690' y='450' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1015' x='690' y='510' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1012' x='690' y='570' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3cuse xlink:href='%23SvgjsPath1015' x='690' y='630' stroke='rgba(52%2c 98%2c 230%2c 1)'%3e%3c/use%3e%3c/g%3e%3cdefs%3e%3cmask id='SvgjsMask1008'%3e%3crect width='683' height='657' fill='white'%3e%3c/rect%3e%3c/mask%3e%3clinearGradient x1='0.95%25' y1='-0.99%25' x2='99.05%25' y2='100.99%25' gradientUnits='userSpaceOnUse' id='SvgjsLinearGradient1009'%3e%3cstop stop-color='%230e2a47' offset='0'%3e%3c/stop%3e%3cstop stop-color='rgba(0%2c 69%2c 158%2c 1)' offset='1'%3e%3c/stop%3e%3c/linearGradient%3e%3cpath d='M-1 0 a1 1 0 1 0 2 0 a1 1 0 1 0 -2 0z' id='SvgjsPath1011'%3e%3c/path%3e%3cpath d='M-3 0 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0z' id='SvgjsPath1014'%3e%3c/path%3e%3cpath d='M-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0z' id='SvgjsPath1010'%3e%3c/path%3e%3cpath d='M2 -2 L-2 2z' id='SvgjsPath1015'%3e%3c/path%3e%3cpath d='M6 -6 L-6 6z' id='SvgjsPath1012'%3e%3c/path%3e%3cpath d='M30 -30 L-30 30z' id='SvgjsPath1013'%3e%3c/path%3e%3c/defs%3e%3c/svg%3e");
    width: 50%;
    height: 100%;
  }

  .form {
    width: 30vw;
  }

  .div-bienvenida,
  .div-bienvenida2 {
    display: flex;
    justify-content: center;
  }

  .h2-bienvenida,
  .h2-bienvenida,
  .h2-title {
    font-size: 25px;
    text-transform: uppercase;
    margin-bottom: 20px;
    text-align: center;
    text-wrap: balance;
    color: #fff;
  }

  .img-logo {
    width: 280px;
    height: 280px;
    margin: 3vh 0 3vh 0;
  }

  .div-soporte {
    display: flex;
    justify-content: center;
    margin: 5vh 0 2vh 0;
  }

  .a-soporte {
    text-decoration: underline;
    text-decoration-thickness: 1px;
    text-underline-offset: 8px;
    color: #fff;
  }

  .div-form {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    align-content: center;
    flex-wrap: wrap;
    width: 50%;
    height: 100%;
  }

  .h2-form {
    padding-bottom: 5vh;
    text-align: center;
  }

  #usuario,
  #password {
    display: block;
    width: calc(100% - 12px);
    height: 30px;
    padding-left: 12px;
    margin: 4px;
    border-bottom: 1px solid #3462e6;
  }

  input#usuario:focus,
  input#password:focus {
    border-bottom: 1px solid #3462e6;
    outline: none;
  }

  label {
    padding: 20px 0 20px 0;
    font-weight: 600;
  }

  .div-input-email,
  .div-input-password,
  .div-input-check {
    margin: 4vh 0 4vh 0;
  }

  .div-btn-login {
    display: flex;
    justify-content: center;
    margin: 5vh 0 2vh 0;
  }

  .btn-login {
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    background-color: #3462e6;
    color: #fff;
    width: 260px;
    width: 100%;
    height: 45px;
    border-radius: 16px;
  }

  .btn-login {
    cursor: pointer;
  }

  .btn-login:hover {
    background-color: #dbdbdb;
    color: #000;
  }

  .btn-login:hover {
    background-color: #fff;
    color: #000;
    border: 1px solid #3462e6;
    box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
  }

  .div-olvide-contraseña {
    display: flex;
    justify-content: flex-end;
    color: #3462e6;
  }

  .div-soporte {
    display: flex;
    flex-direction: column;
    margin-top: 20px;
    justify-content: center;
    align-items: center;
    width: 100%;
  }

  p {
    font-weight: 600;
  }

  .a-olvide {
    text-decoration: none;
    color: #3462e6;
  }

  .div-ayuda {
    position: relative;
    min-height: 100vh;
  }

  .soporte-button {
    position: absolute;
    bottom: 2rem;
    right: 2rem;
    width: 3vw;
    height: 3vw;
    background-color: white;
    border: 2px solid #5a6372;
    border-radius: 50%;
    display: flex;
    justify-content: center;
    align-items: center;
    cursor: pointer;
    transition: all 0.3s ease;
    overflow: hidden;
    z-index: 0;
    cursor: pointer;
    box-shadow: 2px 2px 8px rgba(0, 0, 0, 0.4);
  }

  .soporte-button:hover {
    border: 2px solid #3462e6;
  }

  .soporte-button:hover .info-icon::before {
    color: #3462e6;
  }

  .info-icon::before {
    content: '?';
    font-size: 1.5rem;
    color: #5a6372;
    font-weight: bold;
  }

  .contacto-container {
    position: absolute;
    right: 6vw;
    bottom: 3vh;
    background-color: white;
    box-shadow: 2px 2px 8px rgba(0, 0, 0, 0.2);
    border-radius: 5px;
    width: 0vw;
    height: 10%;
    overflow: hidden;
    transition: all 0.3s ease;
    z-index: 0;
  }

  .correo {
    display: flex;
    text-align: center;
    margin: 3%;
    justify-content: center;
    flex-direction: column;
    align-items: center;
  }

  .correo a {
    color: #5a6372;
  }

  .correo a:hover {
    color: #3462e6;
  }

  .soporte-button:hover + .contacto-container {
    width: 20vw;
  }

  .contacto-container:hover {
    width: 20vw;
  }

  /*Media Query*/
  /* Escritorio extra grande */
  @media only screen and (min-width: 1200px) {
    .div-bienvenida2 {
      display: none;
    }
  }

  /* Escritorio grande */
  @media only screen and (min-width: 992px) and (max-width: 1199px) {
    .div-bienvenida2 {
      display: none;
    }
  }

  /* Escritorio pequeño / tablet */
  @media only screen and (min-width: 768px) and (max-width: 991px) {
    .div-bienvenida2 {
      display: none;
    }
  }

  /* Tablets y phablets */
  @media only screen and (min-width: 576px) and (max-width: 767px) {
    .div-img {
      display: none;
    }

    .div-bienvenida2 {
      display: block;
      padding-bottom: 5vh;
    }

    .div-form {
      width: 100%;
    }

    .form {
      width: 50vw;
    }

    .h2-bienvenida {
      margin-bottom: 8vh;
      color: #000;
    }
  }

  /* Teléfonos */
  @media only screen and (max-width: 575px) {
    .div-img {
      display: none;
    }

    .div-bienvenida2 {
      display: block;
      padding-bottom: 5vh;
    }

    .div-form {
      width: 100%;
    }

    .form {
      width: 50vw;
    }

    .h2-bienvenida {
      margin-bottom: 8vh;
      color: #000;
    }
  }

  .background2 {
    position: relative;
    min-height: 100vh;
    margin: 0;
    padding: 0;
    width: 100vw;
    height: 100vh;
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
