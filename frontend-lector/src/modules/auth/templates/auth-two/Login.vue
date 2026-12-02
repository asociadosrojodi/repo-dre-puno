<script setup lang="ts">
  import ContainerLogin from './Container.vue'
  import { onMounted, ref, computed } from 'vue'
  import Button from '@/common/ui/components/Button.vue'
  import { Environment } from '@/common/services/environment'
  import domain from '../../domain'
  import store from '../../../../common/store'
  import { toastErrorLogin } from '../../../../common/ui/services/toast.service'
  import ImagePreview from '@/common/ui/components/image/ImagePreview.vue'
  const emailEl = ref<HTMLInputElement>()
  const emailIsValid = ref(false)
  const loading = ref(false)
  const passwordEl = ref<HTMLInputElement>()
  const passwordIsValid = ref(false)

  const rememberMeEl = ref<HTMLInputElement>()
  const institutionEl = ref<HTMLElement | null>()
  const subdomain = ref<string>()
  const logo = ref<string>()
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
    const data = ref(store.getters['getSettings'])
    logo.value = data.value.logo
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
    <div class="div-form">
      <ImagePreview
        :loading="loading"
        static
        shape-name="circle"
        :src="Environment.getStorageUrlExternal(logo!, false)!"
        class="h-16 w-16"
      ></ImagePreview>
      <form
        class="min-w-[20.5rem]"
        @submit="$event.preventDefault()"
      >
        <h2 class="h2-form">ACCEDE A TU CUENTA</h2>

        <div class="div-input-usuario">
          <label for="usuario">Email </label>
          <input
            ref="emailEl"
            id="email"
            class="form-input w-full pl-8"
            type="email"
            placeholder="Ingresa tu email"
            @input="handleEmailInput"
            autofocus
            @keypress="handleEmailKey"
          />
        </div>

        <div class="div-input-password">
          <label for="password">Contraseña</label>
          <input
            ref="passwordEl"
            id=""
            class="form-input w-full pl-8"
            type="password"
            autoComplete="on"
            @input="handlePasswordInput"
            @keypress="handlePasswordKey"
            placeholder="Ingresa contraseña"
          />
        </div>

        <div class="div-input-check">
          <input
            class="form-checkbox"
            id="remember"
            type="checkbox"
          />
          <label for="remember">Recordar usuario</label>
        </div>

        <div class="div-btn-login">
          <Button
            class="w-full rounded-lg bg-[#0052CC]"
            :loading="loading"
            @click="login()"
          >
            Iniciar sesión
          </Button>
        </div>

        <div class="div-olvide-contraseña">
          <router-link
            class="text-sm font-medium text-[#0052CC] hover:underline"
            to="/reset-password"
          >
            ¿Olvidaste tu contraseña?
          </router-link>
        </div>
      </form>
    </div>
  </ContainerLogin>
</template>
<style>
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
</style>
