<script setup lang="ts">
  import { ref, toRaw, watch } from 'vue'
  import { PdfReaderSpeechSynthesizer } from '../core/synth'

  const props = defineProps<{
    speechSynthesizer: PdfReaderSpeechSynthesizer
    open: boolean
    text: string
  }>()

  const transitionDuration = 150
  // const synth = new SpeechSythesisController()
  const speechSynthesizer = toRaw(props.speechSynthesizer)
  const playing = ref(false)

  const emit = defineEmits<{
    (e: 'close'): void
  }>()

  watch(
    () => props.open,
    (open) => (open ? onOpen : onClose)()
  )

  const onOpen = () => {
    const text = props.text.trim()
    // If text is empty prevent playing
    if (text.length === 0) {
      emit('close')
      return
    }
    // Else, play
    playing.value = true
    speechSynthesizer.speak(props.text).then(() => {
      emit('close')
    })
  }

  const onClose = () => {
    speechSynthesizer.pause()
    setTimeout(() => (playing.value = false), transitionDuration)
  }

  const onResume = () => {
    playing.value = true
    speechSynthesizer.resume()
  }

  const onPause = () => {
    playing.value = false
    speechSynthesizer.pause()
  }
</script>

<template>
  <div
    class="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 overflow-hidden"
  >
    <div
      class="pointer-events-auto p-4 pb-[calc(var(--bar-h)+1rem)] transition-all"
      :class="[{ 'translate-y-full': !open }]"
      :style="{ transitionDuration: `${transitionDuration}ms` }"
    >
      <div
        class="relative flex gap-2 rounded-md bg-white py-2 px-4 shadow-lg shadow-[rgba(0,0,0,.35)]"
      >
        <i
          v-if="!playing"
          class="bi bi-play icon-button"
          @click="onResume"
        ></i>
        <i
          v-if="playing"
          class="bi bi-pause icon-button"
          @click="onPause"
        ></i>
        <i
          class="bi bi-x-lg icon-button"
          @click="emit('close')"
        ></i>
      </div>
    </div>
  </div>
</template>
