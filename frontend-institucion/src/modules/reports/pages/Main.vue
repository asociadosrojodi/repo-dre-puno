<script setup lang="ts">
  import PageLayout from '@/common/ui/components/layout/PageLayout.vue'
  import Tabs from '../components/Tabs.vue'
  import ReporteGeneral from '../components/GeneralReport.vue'
  import StudentsReport from '../components/StudentsReport.vue'
  import StudentsByInstituteReport from '../components/StudentsByInstituteReport.vue'
  import BooksByPeriod from '../components/BooksByPeriod.vue'
  import BooksByPeriodDetail from '../components/BooksByPeriodDetail.vue'
  import InactivityReport from '../components/InactivityReport.vue'
  import AccesReport from '../components/AccesReport.vue'
  import ReadTimeReport from '../components/ReadTimeReport.vue'
</script>

<template>
  <PageLayout translate="no">
    <template #title>📈 Reportes </template>
    <template #default>
      <Tabs
        :tabs="[
          'Reporte general',
          'Reporte Lectores',
          'Reporte Estudiantes por instituto',
          'Reporte Libros por periodo',
          'Reporte Acceso a la biblioteca',
          'Reporte inactividad',
          'Reporte Tiempo de lectura',
        ]"
      >
        <template #tabContent0>
          <ReporteGeneral></ReporteGeneral>
        </template>
        <template #tabContent1>
          <StudentsReport></StudentsReport>
        </template>
        <template #tabContent2>
          <StudentsByInstituteReport></StudentsByInstituteReport>
        </template>
        <template #tabContent3>
          <BooksByPeriod />
          <BooksByPeriodDetail />
        </template>
        <template #tabContent4>
          <AccesReport />
        </template>
        <template #tabContent5>
          <InactivityReport />
        </template>
        <template #tabContent6>
          <ReadTimeReport />
        </template>
      </Tabs>
    </template>
  </PageLayout>
</template>
