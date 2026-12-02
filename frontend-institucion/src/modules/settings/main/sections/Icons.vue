<script setup lang="ts">
  import { onMounted, Ref, ref } from 'vue'
  import Section from '../components/Section.vue'
  import ImageField from '@/common/ui/components/image/ImageField.vue'
  import domain from '../../domain'
  import { SystemConfigurationModel } from '../../models'
  import { getStorageUrl } from '@/common/services/environment'
  import { toastHandle } from '@/common/ui/services/toast.service'

  // Props
  const props = defineProps<{
    config?: SystemConfigurationModel
  }>()

  const emit = defineEmits(['update'])

  // Refs
  const logoUrl = ref<string>()
  const faviconUrl = ref<string>()
  const logoLoading = ref(false)
  const faviconLoading = ref(false)

  // Hooks
  onMounted(() => {
    if (props.config !== undefined) {
      if (props.config.logo)
        logoUrl.value = getStorageUrl(props.config.logo) ?? undefined
      if (props.config.favicon)
        faviconUrl.value = getStorageUrl(props.config.favicon) ?? undefined
    }
  })

  // Methods
  const uploadFile = (args: {
    fn(): Promise<{ data: string }>
    loadingRef: Ref<boolean | undefined>
    urlRef: Ref<string | undefined>
  }) => {
    args.loadingRef.value = true
    toastHandle(async () => {
      const result = await args.fn()
      args.urlRef.value = getStorageUrl(result.data) ?? undefined
      emit('update')
    }).finally(() => {
      args.loadingRef.value = false
    })
  }

  const handleLogoInput = (file: File) =>
    uploadFile({
      fn: () => domain.updateLogo(file),
      loadingRef: logoLoading,
      urlRef: logoUrl,
    })

  const handleFaviconInput = async (file: File) =>
    uploadFile({
      fn: () => domain.updateFavicon(file),
      loadingRef: faviconLoading,
      urlRef: faviconUrl,
    })
</script>

<template>
  <Section>
    <template #title> Icons </template>

    <small> De preferencia subir imagenes de 225px x 255px </small>

    <div class="flex justify-center space-x-5">
      <ImageField
        :src="logoUrl"
        :loading="logoLoading"
        @input="handleLogoInput($event)"
      >
        <template #label>Logo</template>
      </ImageField>

      <ImageField
        :src="faviconUrl"
        :loading="faviconLoading"
        @input="handleFaviconInput($event)"
      >
        <template #label>Favicon</template>
      </ImageField>
    </div>
  </Section>
</template>

<style>
  .the-grid {
    --auto-grid-min-size: 15rem;
    display: grid;
    gap: 2rem 4rem;
    grid-template-columns: repeat(
      auto-fit,
      minmax(min(100%, var(--auto-grid-min-size)), 1fr)
    );
    grid-auto-flow: dense;
  }
</style>
