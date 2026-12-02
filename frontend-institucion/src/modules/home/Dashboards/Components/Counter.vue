<script setup lang="ts">
  import ModalBasic from '@/common/ui/components/ModalBasic.vue'
  import { ref } from 'vue'
  import DashboardDetails from './DashboardDetails.vue'
  import ListLoader from '@/common/ui/components/ListLoader.vue'

  const open = ref(false)
  const loading = ref(false)
  const props = defineProps<{
    count: number
    container: string
    icon: string
    color: string
    title: string
    value: string
    loader: boolean
    templateLayout: boolean
  }>()

  const setValues = () => {
    open.value = true
  }
</script>
<style>
.stat {
  display: flex;
  align-items: center;
  margin: 0 20px;
}

.stat-icon {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
}

.stat-info {
  text-align: left;
}

.stat-title {
  font-size: 14px;
  color: #666;
  margin: 0;
}

.stat-number {
  font-size: 20px;
  font-weight: bold;
  color: #333;
  margin: 0;
}

.icon-free-books {
  background-color: #eaeaff;
  color: #6f42c1; 
}

.icon-purchased-books {
  background-color: #e6f9e6;
  color: #28a745; 
}
.hover-green {
  background-color: transparent; 
  transition: background-color 0.3s; /* Suavizar el cambio de color */
}

.hover-green:hover {
  background-color: rgb(187 247 208);
}

</style>
<template>
  <div
    @click="setValues()"
    :class="color === 'green' ? 'hover-green flex h-full cursor-pointer flex-col rounded-xl p-4 text-center text-gray-500  transition-all duration-200 hover:bg-${color}-200 hover:text-white' : 'flex h-full cursor-pointer flex-col rounded-xl p-4 text-center text-gray-500  transition-all duration-200 hover:bg-blue-200 hover:text-white'"
     >
    <div class="flex flex-1 ">
      <div
        v-if="loader"
        class="m-auto"
      >
        <ListLoader :loading="loader"></ListLoader>
      </div>
      <div class="stat" v-if="!loader">
        <div :class="container"><i :class="icon"></i></div>
        <div class="stat-info">
          <p class="stat-title">Total De {{ title }}</p>
          <p class="stat-number">{{count}}</p>
        </div>
      </div>
    </div>
  </div>
  <ModalBasic
    :open="open"
    :loading="loading"
    @close-modal="open = false"
  >
    <DashboardDetails
    :name="title"
     :templateLayout="templateLayout"
      :value="value"
      @loading="loading = $event"
      :title="title"
      :open="open"
      :id="0"
    ></DashboardDetails> 
  </ModalBasic>
</template>
