<script setup lang="ts">
  import { onMounted, ref } from 'vue'
  import PageLayout from '@/common/ui/components/layout/PageLayout.vue'
  import ReporteGeneral from './components/general-reports/GeneralReport.vue'
  import StudentsReport from './components/student-reports/StudentsReport.vue'
  import StudentsByInstituteReport from './components/student-reports/StudentsByInstituteReport.vue'
  import BooksByPeriod from './components/books-by-period/BooksByPeriod.vue'
  import { useRoute } from 'vue-router'
  import { ReportKeys } from './content'
  import ReadTimeReport from './components/reading-time/ReadTimeReport.vue'

  
  const router = useRoute();

  const key = router.params.key as string;
  const reportName = ref('');

  onMounted(() => {
    reportName.value = key.replace(/-/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());
  });

</script>

<template>
  <PageLayout translate="no" :title="false" :border="false" style="background: #F8F7FA;">
    <template #default>

        <template v-if="key">
          <ReporteGeneral v-if="key === ReportKeys.generalReport"  />
          <StudentsReport  v-if="key === ReportKeys.studentsDetailReport" />
          <StudentsByInstituteReport v-if="key === ReportKeys.studentsReport" />
          <BooksByPeriod  v-if="key === ReportKeys.booksPeriodReport" />
          <ReadTimeReport v-if="key === ReportKeys.readingTimeReport" />
        </template>
    </template>
  </PageLayout>
</template>
