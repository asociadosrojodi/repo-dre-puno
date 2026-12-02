<template>
  <ModalBasic
    :open="show"
    title="Resumen de lectores importados"
    :size="2"
    :loading="loading"
    :persistent="persistent"
    @close-modal="close"
  >
    <div
      class="px-4 py-2"
      v-if="props.info"
    >
      <div
        role="alert"
        v-if="props.info.studentsImported.length > 0"
      >
        <div class="rounded-t bg-green-500 px-4 py-2 font-bold text-white">
          Lectores importados ({{ props.info.numImportedStudents }})
        </div>
        <div
          class="rounded-b border border-t-0 border-green-400 bg-red-100 px-4 py-3 text-green-700"
        >
          <p v-for="item in props.info.studentsImported">
            {{ item.NOMBRES }} {{ item.APELLIDOS }} - {{ item.DNI }}
          </p>
        </div>
      </div>

      <div
        class="py-2"
        role="alert"
        v-if="props.info.studentsNotImported.length > 0"
      >
        <div class="rounded-t bg-red-500 px-4 py-2 font-bold text-white">
          Lectores no importados ({{
            props.info.studentsNotImported.length
          }})
        </div>
        <div
          class="rounded-b border border-t-0 border-red-400 bg-red-100 px-4 py-3 text-red-700"
        >
          <p v-for="item in props.info.studentsNotImported">
            {{ item.NOMBRES }} {{ item.APELLIDOS }} - {{ item.DNI }}:
            {{ item.MOTIVO }}
          </p>
        </div>
      </div>
    </div>
  </ModalBasic>
</template>

<script setup lang="ts">
  import ModalBasic from '@/common/ui/components/ModalBasic.vue'
  import { onMounted, ref } from 'vue'
  import { ImportResponse } from '../models'

  const props = defineProps<{
    show: boolean
    info: ImportResponse
    persistent: boolean
  }>()

  const loading = ref(false)

  const emit = defineEmits<{
    (e: 'close'): void
  }>()

  const close = () => {
    emit('close')
  }

  onMounted(() => {})
</script>
