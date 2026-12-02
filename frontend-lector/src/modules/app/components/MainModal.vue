<script setup lang="ts">
  import ModalBasic from '@/common/ui/components/ModalBasic.vue'
  import emitter from '@/common/emmit'
  import { ref } from 'vue'
  import {
    DialogContentType,
    ModalActions,
    ModalOpenEvent,
  } from './dialog-types'
  import Button from '@/common/ui/components/Button.vue'

  const open = ref(false)
  const state = ref<{
    id: number
    actions?: ModalActions
    title?: string
    content: string
    contentType: DialogContentType
    color: string
    icon: string
  }>()

  const show = (args: ModalOpenEvent) => {
    if (open.value) {
      close()
    }

    let icon = ''
    let color = ''
    switch (args.type) {
      case 'success':
        icon = 'check-circle'
        color = 'green-500'
        break
      case 'warning':
        icon = 'exclamation-triangle'
        color = 'yellow-500'
        break
      case 'error':
        icon = 'x-circle'
        color = 'red-500'
        break
      default:
        icon = 'info-circle'
        color = 'blue-500'
        break
    }

    state.value = {
      id: args.id,
      title: args.title,
      actions: args.actions,
      content: args.content,
      contentType: args.contentType ?? 'text',
      color,
      icon,
    }

    open.value = true
  }

  const close = (args?: unknown) => {
    open.value = false

    const id = state.value?.id
    if (id) {
      emitter.emit('modal_close', { id, args })
    }
  }

  emitter.on('modal_open', (event) => {
    show(event)
  })
</script>

<template>
  <ModalBasic
    :open="open"
    :size="2"
    @close-modal="close()"
  >
    <div class="hidden text-green-500"></div>
    <div class="hidden text-yellow-500"></div>
    <div class="hidden text-red-500"></div>
    <div class="hidden text-blue-500"></div>
    <div
      v-if="state"
      class="px-4 pb-4"
    >
      <div class="mx-2 flex items-center font-medium text-black">
        <i
          class="mr-3 text-2xl"
          :class="[`text-${state.color}`, `bi bi-${state.icon}`].join(' ')"
        ></i>
        <div
          v-if="state.title"
          class="text-xl"
        >
          {{ state.title }}
        </div>
      </div>
      <div class="mx-2 mt-2 mb-4 text-slate-600">
        <div v-if="state.contentType === 'text'">{{ state.content }}</div>
        <div
          v-else
          v-html="state.content"
        ></div>
      </div>
      <div
        v-if="state.actions === 'confirmation'"
        class="flex justify-end space-x-4"
      >
        <Button
          text
          @click="close(false)"
          >Cancel</Button
        >
        <Button @click="close(true)">Accept</Button>
      </div>
    </div>
  </ModalBasic>
</template>
