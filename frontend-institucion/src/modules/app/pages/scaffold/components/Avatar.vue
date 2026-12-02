<script setup lang="ts">
  import { computed } from 'vue'
  import { User } from '@/common/store/models'
  import store from '@/common/store'
  import { getStorageUrl } from '@/common/services/environment'
  import EmptyAvatar from './EmptyAvatar.vue'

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
  <img
    v-if="avatar"
    class="h-[1em] w-[1em] rounded-full"
    :src="avatar"
    width="32"
    height="32"
    alt="User"
  />
  <empty-avatar
    v-else
    class="h-[1em] w-[1em]"
  ></empty-avatar>
</template>
