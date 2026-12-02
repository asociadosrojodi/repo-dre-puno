<template>
  <Toast
    class="fixed bottom-4 left-1/2 z-60 -translate-x-1/2"
    :type="state?.type"
    :open="open"
    @close="open = false"
  >
    <div
      v-if="state?.contentType === 'text'"
      class="text-md"
    >
      {{ state?.content }}
    </div>
    <div
      v-if="state?.contentType === 'html'"
      class="text-md"
      v-html="state?.content"
    ></div>
  </Toast>
</template>

<script setup lang="ts">
  import emitter from '@/common/emmit'
  import { ref } from 'vue'
  import Toast from '@/common/ui/components/toast/Toast.vue'
  import { ToastRequest } from './dialog-types'

  const open = ref<boolean>(false)
  const state = ref<ToastRequest>()

  emitter.on('toast_open', (args) => {
    resolveReason(args)
  })

  let counter = 0
  const resolveReason = (args: ToastRequest) => {
    // State
    args.contentType = args.contentType ?? 'text'
    args.type = args.type ?? 'info'
    state.value = args

    // Show
    counter += 1
    const stamp = counter
    open.value = true
    const ms = args.type === 'errorLogin' ? 10000 : 3000
    setTimeout(() => {
      if (counter === stamp) {
        open.value = false
      }
    }, ms)
  }
</script>
