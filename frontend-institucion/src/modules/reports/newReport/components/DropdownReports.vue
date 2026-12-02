<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import Button from '@/common/ui/components/Button.vue';
  import Dropdown from '@/common/ui/components/dropdown/Dropdown.vue';
  import { REPORT_LIST } from '../content';
  import { ItemReport } from '../models';

  const router = useRouter();

  const reports = ref(REPORT_LIST);

  const goToReportDetail = (report:ItemReport & {loading:boolean}) => {
    report.loading = true;
    router.replace({ name: 'ReportsDetail', params: { key: report.key } });
    setTimeout(() => {
      report.loading = false;
      location.reload();
    }, 2000);
  };

  const reportsMap = computed(() => {
    return reports.value.map((report) => {
      return {
        ...report,
        loading:false
      };
    });
  });
  const show = ref(false);

</script>

<template>
  <Dropdown
  @change="show = !show"
  :show="show"
  :fromRight="true"
  >
    <template #trigger>
      <Button
      class="bg-white rounded-md btn-sm shadow-md"
        >
          <img src="/src/assets/svg/grid.svg">
        </Button>
    </template>
    <template #default>
      <div class="shadow-md grid grid-cols-4 text-center md:grid-cols-2 lg:grid-cols-3 gap-2 bg-white rounded-lg w-[30rem] p-2 justify-center">
        <div
            v-for="report in reportsMap"
            :key="report.name"
            @click="goToReportDetail(report)"
            class="text-center flex flex-col justify-center items-center gap-0 p-2 rounded-md hover:bg-slate-100 cursor-pointer"
            :class="{ 'bg-slate-100': report.key === $route.params.key  }"
          >
            <!-- abosulte spinner from item -->
            <div v-if="report.loading" class="absolute top-0 left-0 w-full h-full bg-white bg-opacity-90 flex items-center justify-center">
              <div class="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500"></div>
            </div>
            
            <img :src="report.icon">
            <span class="text-sm">{{ report.name }}</span>
          </div>
      </div>
    </template>
  </Dropdown>
</template>
