<script setup lang="ts">
  import { FormBuilder } from '@/common/ire-forms'
  import ImagePreview from '@/common/ui/components/image/ImagePreview.vue'
  import Button from '@/common/ui/components/Button.vue'
  import { onMounted, useSlots } from 'vue'

  const slots = useSlots()

  const props = defineProps({
    src: String,
    loading: {
      type: Boolean,
      default: false,
    },
    shapeName: String,
    showButton: {
      type: Boolean,
      default: true,
    },
    /* This property is not reactive */
    mimeTypes: {
      type: Array<String>,
      default: ['image/jpeg', 'image/png'],
    },
  })

  const emit = defineEmits<{
    (e: 'input', file: File): void
    (e: 'laucherready', launchFn: () => void): void
  }>()

  // Form
  let el: HTMLElement | null = null

  const openFileExplorer = () => {
    if (!props.loading) {
      el?.click()
    }
  }

  const handleDrop = (file: File) => {
    form.get('image')?.setValue(file)
  }

  const form = FormBuilder.build({
    fields: {
      image: FormBuilder.fileInput({
        placeholder: 'Upload a file',
        accept: props.mimeTypes.join(','),
        onValueChange(file) {
          if (file !== null) {
            const accept = props.mimeTypes.some(
              (mimeType) => file.type === mimeType
            )
            if (accept) {
              emit('input', file)
            }
            form.get('image')?.clean()
          }
        },
        onRender(element) {
          el = element
        },
      }),
    },
  })

  // form.image

  onMounted(() => emit('laucherready', openFileExplorer))
</script>

<template>
  <div>
    <div class="mt-4 mb-2">
      <slot name="label"></slot>
    </div>
    <ImagePreview
      :src="src"
      :shapeName="shapeName"
      :loading="loading"
      @click="openFileExplorer()"
      @drop="handleDrop($event)"
    >
      <template
        v-if="slots.empty"
        #empty
      >
        <slot name="empty"></slot>
      </template>
      <!-- <template
        v-if="slots.drag"
        #empty
      >
        <slot name="drag"></slot>
      </template> -->
    </ImagePreview>
    <ire-form
      class="hidden"
      :controller="form"
    ></ire-form>
    <div
      v-if="showButton"
      class="mt-4 flex justify-end"
    >
      <Button
        :enabled="!loading"
        @click="openFileExplorer()"
      >
        Update
      </Button>
    </div>
  </div>
</template>
