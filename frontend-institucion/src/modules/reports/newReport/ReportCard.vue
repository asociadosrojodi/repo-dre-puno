<template>
  <div
    class="bg-white shadow-lg rounded-lg p-6 hover:shadow-xl transition cursor-pointer"
    @click="onClick"
  >
    <div class="flex items-center mb-4">
      <img class="text-4xl mr-4" :src="report.icon">
      <h2 class="text-xl font-semibold">{{ report.name }}</h2>
    </div>
    <p class="text-gray-500">{{ report.description }}</p>
  </div>
</template>

<script lang="ts" setup>
defineProps({
  report: {
    type: Object as () => { name: string; description: string; key: string; icon: string },
    required: true,
  },
});

const emit = defineEmits(['click']);

const onClick = () => {
  emit('click');
};
</script>

<style scoped>
  .hover\:shadow-xl:hover {
    box-shadow: 0 10px 15px rgba(0, 0, 0, 0.1);
  }
</style>
