<template>
  <li
    class="mb-0.5 rounded-sm px-3 py-2 last:mb-0"
    :class="activeCondition && 'bg-slate-900'"
  >
    <slot
      :handleClick="handleClick"
      :expanded="expanded"
    />
  </li>
</template>

<!-- <script>
  import { ref } from 'vue'

  export default {
    name: 'SidebarLinkGroup',
    props: ['activeCondition'],
    setup(props) {
      const expanded = ref(props.activeCondition)

      const handleClick = () => {
        expanded.value = !expanded.value
      }

      return {
        expanded,
        handleClick,
      }
    },
  }
</script> -->

<script setup lang="ts">
  import { ref } from 'vue'

  // const props = defineProps(['activeCondition'])
  const props = defineProps({
    activeCondition: Boolean,
  })

  const expanded = ref(props.activeCondition)

  const handleClick = () => {
    expanded.value = !expanded.value
  }
</script>
