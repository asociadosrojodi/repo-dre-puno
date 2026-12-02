<template>
  <Base>
    <template #title> Restablecer contraseña</template>
    <form>
      <div class="space-y-4">
        <div>
          <label
            class="mb-1 block text-sm font-medium"
            for="email"
            >Email <span class="text-rose-500">*</span></label
          >
          <i class="bi bi-person absolute py-2 pl-2 text-[#7b7f85]"></i>
          <input
            id="email"
            class="form-input w-full pl-8"
            type="email"
            ref="emailRef"
          />
        </div>
      </div>
      <div class="mt-6 flex items-center justify-between">
        <div class="mr-1">
          <router-link
            class="text-sm underline hover:no-underline"
            to="/login"
          >
            Regresar
          </router-link>
        </div>
        <div class="mt-6 flex justify-end">
          <template v-if="time > 0"> Try again in {{ time }} sec. </template>
          <Button
            v-else
            class="btn whitespace-nowrap bg-indigo-500 text-white hover:bg-indigo-600"
            @click="handleResetPassword()"
            :disabled="loading"
          >
            Enviar
          </Button>
        </div>
      </div>
    </form>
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
            Realizado correctamente.
          </div>
        </div>
        <div class="mb-10 text-sm">
          <div class="space-y-2">
            <p>
              Si el correo existe, se enviará un enlace para cambiar su
              contraseña, válido por 5 min.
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
  import { ref } from 'vue'
  import domain from './domain'
  import ModalBasic from '@/common/ui/components/ModalBasic.vue'
  import { modalError } from '@/common/ui/services/modal.service'
  import { toastError } from '@/common/ui/services/toast.service'
  import Base from './partials/Base.vue'

  const modal = ref<{
    open: boolean
    size: number
  }>({
    open: false,
    size: 1,
  })

  const emailRef = ref<HTMLInputElement | null>(null)

  const loading = ref<Boolean>(false)

  const time = ref<number>(0)

  const handleResetPassword = () => {
    loading.value = true
    const email = emailRef.value!.value
    if (email === '' || !email) {
      toastError('Debe ingresar el email')
      return
    }
    domain
      .resetPassword(email)
      .then(() => {
        modal.value.open = true
        time.value = 300
        countDownTimer()
      })
      .catch((error) => {
        modalError(error.message)
        time.value = 0
      })
      .finally(() => {
        loading.value = false
      })
  }

  function countDownTimer() {
    if (time.value > 0) {
      setTimeout(() => {
        time.value -= 1
        countDownTimer()
      }, 1000)
    }
  }
</script>
