<script setup lang="ts">
  import { computed, onMounted, ref } from 'vue'
  import domain from './domain'
  import Button from '@/common/ui/components/Button.vue'
  import Base from './partials/Base.vue'
  import { toastErrorLogin } from '@/common/ui/services/toast.service'
  import { handleReCaptcha } from './helpers/recaptcha.helper'
  import store from '@/common/store'
  import { computed as reactivity } from '@vue/reactivity'

  const loading = ref(false)

  const emailEl = ref<HTMLInputElement>()
  const emailIsValid = ref(false)

  const passwordEl = ref<HTMLInputElement>()
  const passwordIsValid = ref(false) 

  const rememberMeEl = ref<HTMLInputElement>()

  const formIsValid = computed(
    () => emailIsValid.value && passwordIsValid.value
  )

  const settings = reactivity(() => store.state.settings)

  const usedRecaptcha = computed(() => settings.value?.usedRecaptcha ?? false)

  const executeReCaptcha = handleReCaptcha()

  const login = async () => {
    const email = emailEl.value!.value
    const password = passwordEl.value!.value

    let recaptchaToken = null
    if (usedRecaptcha.value && executeReCaptcha) {
      recaptchaToken = await executeReCaptcha('login')
      if (!recaptchaToken ) {
        toastErrorLogin('Por favor, verifica que no eres un robot')
        return
      }
    }

    if (formIsValid.value) {
      loading.value = true
      try{
        domain
          .login({
            email, 
            password,
            recaptchaToken
          })
          .then(() => {
            handleRememberEmail(email)
            window.location.reload()
          })
          .catch((error) => {
            toastErrorLogin(error.message)
          })
          
      } catch(error){
        console.log(error)
      } finally {
            loading.value = false
          }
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

  onMounted(async() => {

    getEmailFromStorage()

  })
</script>

<template>
  <Base>
    <form
      @submit="$event.preventDefault()"
      class="min-w-[17.5rem]"
    >
      <div class="space-y-4">
        <div class="flex flex-col space-y-2">
          <label
            class="block text-base font-bold leading-5"
            for="email"
          >
            Usuario
          </label>

          <div class="flex flex-row items-center">
            <div class="absolute flex items-center justify-center p-1">
              <i class="bi bi-person text-[#7b7f85]"></i>
            </div>

            <input
              ref="emailEl"
              id="email"
              class="form-input w-full pl-6"
              type="email"
              @input="handleEmailInput"
              @keypress="handleEmailKey"
            />
          </div>
        </div>

        <div class="flex flex-col space-y-2">
          <label
            class="block text-base font-bold leading-5"
            for="password"
          >
            Contraseña
          </label>

          <div class="flex flex-row items-center">
            <div class="absolute flex items-center justify-center p-1">
              <i class="bi bi-lock-fill text-[#7b7f85]"></i>
            </div>

            <input
              ref="passwordEl"
              id="password"
              class="form-input w-full pl-6"
              type="password"
              autoComplete="on"
              @input="handlePasswordInput"
              @keypress="handlePasswordKey"
            />
          </div>
        </div>
      </div>

      <div class="flex items-center justify-between py-2">
        <div
          class="flex cursor-pointer select-none items-center justify-center space-x-1 p-1"
        >
          <input
            ref="rememberMeEl"
            id="rememberMe"
            class="form-checkbox cursor-pointer"
            type="checkbox"
          />

          <label
            class="cursor-pointer text-sm font-medium"
            for="rememberMe"
          >
            Recordar
          </label>
        </div>

        <div class="">
          <router-link
            class="text-sm font-medium text-[#0052CC] hover:underline"
            to="/reset-password"
          >
            ¿Olvidaste tu contraseña?
          </router-link>
        </div>
      </div>

      <div class="py-2">
        <Button
          class="w-full rounded-lg bg-[#0052CC]"
          :loading="loading"
          @click="login()"
        >
          Iniciar sesión
        </Button>
      </div>
    </form>
  </Base>
</template>

<style>
  .hidden-text {
    width: 0;
    opacity: 0;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .visible-text {
    width: fit-content;
    opacity: 1;
  }
</style>
