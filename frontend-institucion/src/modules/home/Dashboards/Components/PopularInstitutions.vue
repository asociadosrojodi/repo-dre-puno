<template>
  <div
        v-if="loader"
        class="flex h-full flex-col rounded-xl shadow-lg bg-white p-2 px-8 text-center text-gray-500 shadow-lg" style="font-family: 'inter';"
    >
        <ListLoader :loading="loader"></ListLoader>
    </div>
    <div class="popular-institutions h-full rounded-xl shadow-lg bg-white p-2 px-8 text-center text-gray-500 shadow-lg" v-if="!loader">
      <div class="mt-2  text-left text-md font-semibold text-[16px]">
      <div class="w-fit" style="
    gap: 4px;
    align-items: center;
    display: flex;
">
        {{ title }}
        <button class="info-button" @click="setValuesMore()">
          <i class="bi bi-info-circle"></i>
</button>
      </div>
      <hr class="my-4 border-t border-gray-300">
    </div>
      <table class="w-full table-auto">
        <thead>
          <tr class="text-left border-b">
            <th class="py-2 text-center">CARRERA</th>
            <th class="py-2 text-center">ALUMNADO</th>
            <th class="py-2 text-center">HORAS LEÍDAS</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(institution, index) in paginatedInstitutions" :key="index" class="border-b hover:bg-gray-50" style="cursor: pointer;" v-on:click="change({id:institution.id,name:institution.name})">
            <td class="py-3" style="text-align: left;white-space: nowrap;overflow: hidden;text-overflow: ellipsis;" >
              <div class="flex items-center">
                <span
                  class="w-6 h-6 rounded-full mr-2"
                  :style="{ backgroundColor: institution.iconBackground,textAlign: 'center', lineHeight: '1.5',alignContent: 'center' }"
                ><i class="bi bi-mortarboard" :style=" {color:institution.iconColor}"></i></span>
                <div style="white-space: nowrap;overflow: hidden;text-overflow: ellipsis;">
                    <span class="font-medium">{{ index + 1 }}. {{ institution.name.length > 23 ? institution.name.slice(0, 20) + '...' : institution.name }}</span>
                </div>
              </div>
            </td>
            <td class="py-3" style="display: flex;justify-content: space-evenly;align-items: center;">
              <span class="font-semibold">{{ institution.students }}</span>
              <span
                :class="{
                  'text-green-600 bg-green-100 px-2 py-1 rounded ml-2': institution.change > 0,
                  'text-red-600 bg-red-100 px-2 py-1 rounded ml-2': institution.change < 0,
                  'text-gray-600 bg-gray-100 px-2 py-1 rounded ml-2': institution.change == 0
                }"
              >
                {{ institution.change > 0 ? `+${Number(institution.change).toFixed(2)}%` : `${Number(institution.change).toFixed(2)}%` }}
              </span>
            </td>
            <td class="py-3 text-center">{{ institution.monthlyVisits ?? 0 }}</td>
          </tr>
        </tbody>
      </table>
      <div class="flex justify-center mt-4 space-x-2 justify-between w-full pb-5" style="align-items: center;">
        <h1>Mostrando {{ itemsPerPage }} del top 20</h1>
        <div class="button-pages" style="align-items: center;">
          <button
          v-for="page in totalPages"
          :key="page"
          @click="currentPage = page"
          :class="{
            'px-4 py-1 rounded border border-gray-300 hover:bg-gray-100': true,
            'bg-blue-600 text-white hover:text-black': page === currentPage
          }"
        >
          {{ page }}
        </button>
        </div>
      </div>
    </div>
    <ModalBasic
    :open="openTwo"
    :loading="loadingTwo"
    @close-modal="openTwo = false"
  >
    <DashboardMore
    :template-layout="templateLayout"
      :value="value"
      @loading="loadingTwo = $event"
      @change="change($event)"
      :title="title"
      :open="openTwo"
    ></DashboardMore>
  </ModalBasic>
  <ModalBasic
    :open="open"
    :loading="loading"
    @close-modal="open = false"
  >
    <DashboardDetails
    :template-layout="templateLayout"
    @close="open = false, openTwo = true"
    :show="true"
      :value="value"
      :id="id"
      :name="nameData"
      :db-source="dbSource"
      @loading="loading = $event"
      :title="title"
      :open="open"
    ></DashboardDetails>
  </ModalBasic>
  </template>
  
  <script setup lang="ts">
import { ref, computed } from 'vue';
import { DashBoardCareer} from '../models';
import ListLoader from '@/common/ui/components/ListLoader.vue'
import ModalBasic from '@/common/ui/components/ModalBasic.vue'
  import DashboardMore from './DashboardMore.vue'
  import DashboardDetails from './DashboardDetails.vue';
  const loading = ref(false)
  const dbSource = ref('')
const props = defineProps<{
    institutions: DashBoardCareer[];
    loader: boolean;
    title:string;
    value: string;
    templateLayout: boolean;
  }>()
const id = ref()
const loadingTwo = ref(false)
const open=ref(false)
const openTwo = ref(false)
const currentPage = ref(1);
const itemsPerPage = ref(5);
const nameData= ref('')
const setValuesMore = () => {
    openTwo.value = true
  }
  const change = (data:{id:number,name:string}) => {
    console.log("hola",data.id,data.name)
    id.value = data.id
    nameData.value = data.name
    openTwo.value = false
    open.value = true
    
  }

const paginatedInstitutions = computed(() => {
    const start = (currentPage.value - 1) * itemsPerPage.value;
    const end = start + itemsPerPage.value;
    return props.institutions.slice(start, end);
});

const totalPages = computed(() => {
    return Math.ceil(props.institutions.length / itemsPerPage.value);
});
  </script>
  
  <style scoped>
  /* No custom styles needed as Tailwind CSS is handling everything */
  </style>
  