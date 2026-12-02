<template>
    
  <div
    class="card flex-1 " 
    :style="{ boxShadow: color + ' 0px 2px 0px 0px' }"
  >
  <div
        v-if="loader"
        class="m-auto"
      >
        <ListLoader :loading="loader"></ListLoader>
      </div>
    <div class="first-row"  v-if="!loader">
      <div
        class="icon"
        :style="{ color: color, backgroundColor: background }"
      >
      <i class="bi bi-file-earmark"></i>
      </div>
      <div class="counter">{{ counter }}</div>
    </div>
    <div class="second-row"  v-if="!loader">
      <div class="text">{{ text }}</div>
    </div>
    <div class="third-row"  v-if="!loader&&percentage.includes('-')">
      <div class="percentage">{{ percentage }}</div>
      <div
        class="anotation"
        v-if="percentage.includes('-')"
      >
      menos que el mes pasado
      </div>
      
    </div>
    <div class="third-row" v-else-if="!loader&&percentage!='null %'&&!percentage.includes('0.00')">
        <div class="percentage">+{{ percentage }}</div>
        <div class="anotation">
        más que el mes pasado
      </div>
    </div>
    <div class="third-row" v-else-if="!loader">
        <div class="anotation">
        igual que el mes pasado
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
  import ListLoader from '@/common/ui/components/ListLoader.vue'
import { ref, watch } from 'vue';
  const props = defineProps<{
    background: string
    counter: number | String
    text: string
    percentage: string
    color: string
    loader: boolean
  }>()


</script>

<style scoped>
  .third-row {
    gap: 0.2rem;
    display: flex;
  }
  .anotation {
    font-size: x-small;
    align-content: end;
    color: #9ca3af;
  }
  .percentage {
    font-weight: 600;
    color: #444050;
    font-size: small;
  }
  .counter {
    color: #444050;
    font-weight: 500;
    font-size: larger;
  }
  .text {
    font-size: smaller;
    color: #6d6b77;
    font-weight: 400;
  }
  .icon {
    text-align: center;
    place-content: center;
    /* height: 1rem; */
    width: 14%;
    height: auto;
    border-radius: 4px;
  }

  .first-row {
    height: 1.7rem;
    display: flex;
    gap: 0.5rem;
    display: flex;
  }

  .card {
    background-color: white;
    padding: 16px;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }
</style>
