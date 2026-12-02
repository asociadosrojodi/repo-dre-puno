<script setup lang="ts">
  import { computed } from 'vue'
  import { User } from '@/common/store/models'
  import store from '@/common/store'
  import { getStorageUrl } from '@/common/services/environment'
  import EmptyAvatar from './EmptyAvatar.vue'
  import ImagePreview from '@/common/ui/components/image/ImagePreview.vue'

  /// Computed
  // const user = computed<User>(() => store.getters['getUser'])
  const user = computed<User>(() => store.state.user!)
  const avatar = computed(() => {
    const avatar = user.value.avatar
    if (!avatar) {
      return undefined
    }
    return getStorageUrl(avatar)
  })
</script>

<template>
  <!-- <img
    v-if="avatar"
    class="h-[1em] w-[1em] rounded-full"
    :src="avatar"
    width="32"
    height="32"
    alt="User"
  /> -->

  <ImagePreview
    static
    v-if="avatar"
    shape-name="circle"
    class="h-10 w-10"
    :src="avatar"
    ></ImagePreview>
  <empty-avatar
    v-else
    class="h-10 w-10"
  ></empty-avatar>
</template>
