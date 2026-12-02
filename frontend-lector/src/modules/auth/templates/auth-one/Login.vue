<script setup lang="ts">
  import ContainerLogin from './Container.vue'
  import { onMounted, ref, computed } from 'vue'
  import Button from '@/common/ui/components/Button.vue'
  import { Environment } from '@/common/services/environment'
  import domain from '../../domain'
  import { toastErrorLogin } from '../../../../common/ui/services/toast.service'
  const emailEl = ref<HTMLInputElement>()
  const emailIsValid = ref(false)
  const loading = ref(false)
  const passwordEl = ref<HTMLInputElement>()
  const passwordIsValid = ref(false)

  const rememberMeEl = ref<HTMLInputElement>()
  const institutionEl = ref<HTMLElement | null>()
  const subdomain = ref<string>()

  const formIsValid = computed(
    () => emailIsValid.value && passwordIsValid.value
  )

  const login = () => {
    const email = emailEl.value!.value
    const password = passwordEl.value!.value

    if (formIsValid.value) {
      loading.value = true
      domain
        .login(email, password)
        .then(() => {
          handleRememberEmail(email)
          window.location.reload()
        })
        .catch((error) => {
          toastErrorLogin(error.message)
        })
        .finally(() => {
          loading.value = false
        })
    }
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
    if (event.key === 'Enter') {
      passwordEl.value!.focus()
    }
  }

  const handlePasswordKey = (event: KeyboardEvent) => {
    if (event.key === 'Enter') {
      login()
    }
  }

  const getEmailFromStorage = () => {
    const email = localStorage.getItem('email')
    if (email != '' && email != null) {
      emailEl.value!.value = email
      rememberMeEl.value!.checked = true
      emailIsValid.value = true
    }
  }

  const handleRememberEmail = (email: string) => {
    if (rememberMeEl.value!.checked) {
      localStorage.setItem('email', email)
    } else {
      localStorage.setItem('email', '')
    }
  }

  const showText = () => {
    const text = institutionEl.value?.querySelector('.text')

    institutionEl.value?.classList.add('w-[9rem]')
    institutionEl.value?.classList.remove('w-[2.3rem]')

    text?.classList.remove('hidden-text')
    text?.classList.add('visible-text')
  }

  const hideText = () => {
    const text = institutionEl.value?.querySelector('.text')

    institutionEl.value?.classList.remove('w-[9rem]')
    institutionEl.value?.classList.add('w-[2.3rem]')

    text?.classList.add('hidden-text')
    text?.classList.remove('visible-text')
  }

  const goToIntitution = () => {
    window.open(subdomain.value)
  }

  const setSubdomain = () => {
    const subdomainName = location.hostname.split('.')[0]
    const subdomainExample = Environment.institutionFrontUrl
    subdomain.value = subdomainExample.replace('subdomain', subdomainName)
  }

  onMounted(() => {
    getEmailFromStorage()
    setSubdomain()
  })
</script>
<template>
  <ContainerLogin>
    <form
      @submit="$event.preventDefault()"
      class="min-w-[17.5rem]"
    >
      <div class="mb-4">
        <div class="mb-0">
          <label
            class="block text-base font-bold leading-5"
            for="email"
          >
            Usuario
          </label>
          <i class="bi bi-person absolute py-2 pl-2 text-[#7b7f85]"></i>
          <input
            ref="emailEl"
            id="email"
            class="form-input w-full pl-8"
            type="email"
            @input="handleEmailInput"
            @keypress="handleEmailKey"
          />
        </div>
        <div class="mb-0">
          <label
            class="leading-2 block text-base font-bold"
            for="password2"
          >
            Contraseña
          </label>
          <i class="bi bi-lock-fill absolute py-2 pl-2 text-[#7b7f85]"></i>
          <input
            ref="passwordEl"
            id="password2"
            class="form-input w-full pl-8"
            type="password"
            autoComplete="on"
            @input="handlePasswordInput"
            @keypress="handlePasswordKey"
          />
        </div>
      </div>

      <div class="mb-14 flex items-center justify-between">
        <div>
          <input
            ref="rememberMeEl"
            id="rememberMe"
            class="form-checkbox"
            type="checkbox"
          />
          <label
            class="ml-2 text-sm font-medium"
            for="rememberMe"
          >
            Recordar
          </label>
        </div>
        <div class="mr-1">
          <router-link
            class="text-sm font-medium text-[#0052CC] hover:underline"
            to="/reset-password"
          >
            ¿Olvidaste tu contraseña?
          </router-link>
        </div>
      </div>

      <div>
        <Button
          class="w-full rounded-lg bg-[#0052CC]"
          :loading="loading"
          @click="login()"
        >
          Iniciar sesión
        </Button>
      </div>
    </form>

    <div
      @mouseenter="showText()"
      @mouseleave="hideText()"
      ref="institutionEl"
      class="absolute bottom-2 left-4 flex w-[2.3rem] cursor-pointer flex-row items-center rounded-full border py-2 px-2 text-zinc-600 transition-all duration-500 hover:text-[#0052CC] lg:bottom-6 lg:right-4"
    >
      <i
        class="bi bi-chevron-left h-fit text-center text-lg font-extrabold leading-none"
      ></i>
      <div
        @click="goToIntitution()"
        class="hidden-text text ml-3 text-ellipsis whitespace-nowrap font-dm-sans text-sm duration-700"
      >
        Ir a institución
      </div>
    </div>
  </ContainerLogin>
</template>
