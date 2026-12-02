<script setup lang="ts">
  import { computed, onMounted, ref } from 'vue'
  import domain from './domain'
  import Button from '@/common/ui/components/Button.vue'
  import repository from './repository'
  import { Environment } from '@/common/services/environment'
  import ImagePreview from '@/common/ui/components/image/ImagePreview.vue'
import store from '@/common/store'
import { toastError } from '@/common/ui/services/toast.service'

  const appName = ref('Welcome back! ✨')
  const appNameColor = ref('black')
  const logo = ref<string>()
  const banner = ref<string>()

  const loading = ref(false)
  const loadingImages = ref(true)

  const emailRef = ref<HTMLInputElement>()
  const emailIsValid = ref(false)

  const passwordRef = ref<HTMLInputElement>()
  const passwordIsValid = ref(false)

  const formIsValid = computed(
    () => emailIsValid.value && passwordIsValid.value
  )

  const handleLogin = () => {
    const email = emailRef.value!.value
    const password = passwordRef.value!.value

    if (formIsValid.value) {
      loading.value = true
      domain
        .login(email, password)
        // .fakeLogin(email, password)
        .then(() => {
          window.location.reload()
        })
        .catch((error) => {
          toastError(error.message)
        })
        .finally(() => {
          loading.value = false
        })
    }
  }

  const getAppName = () => {
    repository.getAppName().then(async ({ data, message }) => {
      loadingImages.value = false
      store.commit('setSettings', data)
      const applicationName = data.applicationName
      logo.value = data.logo
      banner.value = data.banner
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

  const handleEmailInput = ({ target }: Event) => {
    const el = target as HTMLInputElement
    emailIsValid.value = el.value.length > 0
  }

  const handlePasswordInput = ({ target }: Event) => {
    const el = target as HTMLInputElement
    passwordIsValid.value = el.value.length > 0
  }

  const handleEmailKey = (event: KeyboardEvent) => {
    // event.preventDefault()
    if (event.key === 'Enter') {
      passwordRef.value!.focus()
    }
  }

  const handlePasswordKey = (event: KeyboardEvent) => {
    // event.preventDefault()
    if (event.key === 'Enter') {
      handleLogin()
    }
  }

  onMounted(() => {
    getAppName()
  })

  const appLogoUrl = Environment.appLogoUrl
</script>

<template>
  <main class="bg-white">
    <div class="relative flex">
      <!-- Content -->
      <div class="w-full md:w-1/2">
        <div class="flex h-full min-h-screen flex-col after:flex-1">
          <div class="flex-1">
            <div
              class="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8"
            >
              <!-- Logo -->
              <ImagePreview
              :loading="loadingImages"
                static
                shape-name="circle"
                :src="Environment.getStorageUrl(logo)!"
                class="h-16 w-16"
              ></ImagePreview>
            </div>
          </div>

          <div class="mx-auto max-w-sm px-4 py-8">
            <h1
              class="mb-6 text-3xl font-bold"
              :style="{ color: appNameColor }"
            >
              {{ appName }}
            </h1>
            <!-- Form -->
            <form
              @submit="$event.preventDefault()"
              class="min-w-[17.5rem]"
            >
              <div class="space-y-4">
                <div>
                  <label
                    class="mb-1 block text-sm font-medium"
                    for="email"
                  >
                    Correo electrónico
                  </label>
                  <input
                    ref="emailRef"
                    id="email"
                    class="form-input w-full"
                    type="email"
                    @input="handleEmailInput"
                    @keypress="handleEmailKey"
                  />
                </div>
                <div>
                  <label
                    class="mb-1 block text-sm font-medium"
                    for="password"
                  >
                    Contraseña
                  </label>
                  <input
                    ref="passwordRef"
                    id="password"
                    class="form-input w-full"
                    type="password"
                    autoComplete="on"
                    @input="handlePasswordInput"
                    @keypress="handlePasswordKey"
                  />
                </div>
              </div>
              <div class="mt-6 flex items-center justify-between">
                <div class="mr-1">
                  <router-link
                    class="text-sm underline hover:no-underline"
                    to="/reset-password"
                  >
                    ¿Olvidaste tu contraseña?
                  </router-link>
                </div>
                <Button
                  :disabled="!formIsValid"
                  :loading="loading"
                  @click="handleLogin()"
                >
                  Iniciar sesión
                </Button>
              </div>
            </form>

            <!-- <div class="mt-6 border-t border-slate-200 pt-5">
              <div class="text-sm">
                Don’t you have an account?
                <router-link
                  class="font-medium text-indigo-500 hover:text-indigo-600"
                  to="/signup"
                >
                  Sign Up
                </router-link>
              </div>

              <div class="mt-5">
                <div class="rounded bg-amber-100 px-3 py-2 text-amber-600">
                  <svg
                    class="mr-2 inline h-3 w-3 shrink-0 fill-current"
                    viewBox="0 0 12 12"
                  >
                    <path
                      d="M10.28 1.28L3.989 7.575 1.695 5.28A1 1 0 00.28 6.695l3 3a1 1 0 001.414 0l7-7A1 1 0 0010.28 1.28z"
                    />
                  </svg>
                  <span class="text-sm">
                    To support you during the pandemic super pro features are
                    free until March 31st.
                  </span>
                </div>
              </div>
            </div> -->
          </div>
        </div>
      </div>

      <!-- Image -->
      <div
        class="absolute top-0 bottom-0 right-0 hidden md:block md:w-1/2"
        aria-hidden="true"
      >
        <!-- <img
          class="h-full w-full object-cover object-center"
          :src="Environment.getStorageUrl(banner)!"
          width="760"
          height="1024"
          alt="Authentication"
        /> -->
        <ImagePreview
        :loading="loadingImages"
                static
                :src="Environment.getStorageUrl(banner)!"
                class="h-full w-full object-cover object-center"
              ></ImagePreview>
        <img
          class="absolute top-1/4 left-0 ml-8 hidden -translate-x-1/2 lg:block"
          src="@/common/ui/catalog/images/auth-decoration.png"
          width="218"
          height="224"
          alt="Authentication decoration"
        />
      </div>
    </div>
  </main>
</template>
