<template>
  <Base>
    <template #title></template>

    <template v-if="loading">
      <div></div>
    </template>

    <form v-if="validToken.success">
      <div class="space-y-4">
        <div>
          <label
            class="mb-1 block text-sm font-medium"
            for="email"
            >Email Address <span class="text-rose-500">*</span></label
          >
          <input
            id="email"
            class="form-input w-full"
            type="email"
            ref="emailRef"
          />
        </div>

        <div>
          <label
            class="mb-1 block text-sm font-medium"
            for="password"
            >New Password</label
          >
          <input
            ref="passwordRef"
            id="password"
            class="form-input w-full"
            type="password"
            autoComplete="on"
          />
        </div>
      </div>
      <div class="mt-6 flex justify-end">
        <Button
          class="btn whitespace-nowrap bg-indigo-500 text-white hover:bg-indigo-600"
          @click="handleChangePassword()"
          :disabled="loadingButton"
        >
          Change Password
        </Button>
      </div>
    </form>

    <template v-else>
      {{ validToken.message }}
    </template>

    <div class="mt-6 flex items-center justify-between">
      <div class="mr-1">
        <router-link
          class="text-sm underline hover:no-underline"
          to="/reset-password"
        >
          Back to Forgot Password?
        </router-link>
      </div>
    </div>
  </Base>

  <ModalBasic
    id="success-modal"
    :open="modal.open"
    :loading="false"
    @close-modal="modal.open = false"
    :size="modal.size"
  >
    <div class="flex space-x-4 p-5">
      <div
        class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-100"
      >
        <svg
          class="h-4 w-4 shrink-0 fill-current text-green-500"
          viewBox="0 0 16 16"
        >
          <path
            d="M8 0C3.6 0 0 3.6 0 8s3.6 8 8 8 8-3.6 8-8-3.6-8-8-8zm0 12c-.6 0-1-.4-1-1s.4-1 1-1 1 .4 1 1-.4 1-1 1zm1-3H7V4h2v5z"
          />
        </svg>
      </div>
      <div>
        <div class="mb-2">
          <div class="text-lg font-semibold text-slate-800">
            Operación exitosa.
          </div>
        </div>
        <div class="mb-10 text-sm">
          <div class="space-y-2">
            <p>
              Su contraseña cambio exitosamente, ahora puede iniciar sessión con
              su nueva contraseña.
            </p>
          </div>
        </div>
        <div class="flex flex-wrap justify-end space-x-2">
          <button
            class="btn border-slate-200 text-slate-600 hover:border-slate-300"
            @click.stop="modal.open = false"
          >
            Aceptar
          </button>
        </div>
      </div>
    </div>
  </ModalBasic>
</template>

<script lang="ts" setup>
  import { ref, onMounted } from 'vue'
  import domain from './domain'
  import ModalBasic from '@/common/ui/components/ModalBasic.vue'
  import { useRoute } from 'vue-router'
  import router from '@/router'
  import { modalError } from '@/common/ui/services/modal.service'
  import Base from './partials/Base.vue'
  import Button from '@/common/ui/components/Button.vue'
  import { toastError } from '@/common/ui/services/toast.service'

  const route = useRoute()

  const resetToken = ref<string | null>(null)

  const modal = ref<{
    open: boolean
    size: number
  }>({
    open: false,
    size: 1,
  })

  const validToken = ref<{
    success: boolean
    message: string
  }>({
    success: false,
    message: '',
  })

  const emailRef = ref<HTMLInputElement | null>(null)

  const passwordRef = ref<HTMLInputElement | null>(null)

  const loading = ref<boolean>(false)

  const loadingButton = ref<boolean>(false)

  const handleChangePassword = () => {
    loadingButton.value = true
    const email = emailRef.value!.value
    const password = passwordRef.value!.value

    if (email !== '' && password !== '') {
      domain
        .changePassword(email, password, resetToken.value as string)
        .then(() => {
          modal.value.open = true
          setTimeout(() => {
            router.push('/login')
          }, 5000)
        })
        .catch((error) => {
          toastError(error.message)
          router.push('/reset-password')
        })
        .finally(() => {
          loadingButton.value = false
        })
    } else {
      toastError('Debe ingresar el email y contraseña')
    }
  }

  function checkResetToken() {
    domain
      .verifyResetToken(resetToken.value as string)
      .then((result) => {
        validToken.value = result.data
      })
      .catch((error) => {
        toastError(error.message)
      })
      .finally()
  }

  onMounted(() => {
    const _resetToken = route.query.reset_token
    if (!_resetToken) {
      router.push('/login')
      return
    }
    resetToken.value = _resetToken as string
    checkResetToken()
  })
</script>
