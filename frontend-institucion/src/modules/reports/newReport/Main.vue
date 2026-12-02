<script setup lang="ts">
  import { ref } from 'vue'
  import PageLayout from '@/common/ui/components/layout/PageLayout.vue'
  import ReportCard from './ReportCard.vue'
  import { useRouter } from 'vue-router'
  import { REPORT_LIST } from './content';

  const router = useRouter();

  const reports = ref(REPORT_LIST);

  const goToReportDetail = (key: string) => {
    router.push({ name: 'ReportsDetail', params: { key } });
  };

</script>

<template>
  <PageLayout translate="no" style="background: #F8F7FA;">
    <template #title>📈 Reportes </template>
    <template #default>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <ReportCard
          v-for="report in reports"
          :key="report.name"
          :report="report"
          @click="goToReportDetail(report.key)"
        />
      </div>
    </template>
  </PageLayout>
</template>
