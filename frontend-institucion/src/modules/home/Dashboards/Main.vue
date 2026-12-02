<script setup lang="ts">
  import Counter from './Components/Counter.vue'
  import domain from './domain'
  import { onMounted, ref } from 'vue'
  import { DashboardResponse } from './models'
  import Cards from './Components/Cards.vue'
  import LineChart from './Components/LineChart.vue'
  import doughnut from './Components/doughnut.vue'
  import PopularInstitutions from './Components/PopularInstitutions.vue'
  import InstitutionsMapTable from './Components/institutionsMapTable.vue'
  import TopBooksByCareer from './Components/TopBooksByCareer.vue'
  import MostReadBooks from './Components/MostReadBooks.vue'
  import CategoryChart from './Components/CategoryChart.vue'

  const dashboardData = ref<DashboardResponse>({
    usersThisMonth: 0,
    usersLastMonthPercentage: '',
    hoursPerday: '',
    hoursPerdayPercentage: '',
    topBooksByCategory: [],
    topBooksByCategoryData: [],
    topBooksByCategoryLabels: [],
    inactiveReadersThisMonth: 0,
    inactiveReadersLastMonthPercentage: '',
    mostVisitedBooks: 0,
    mostVisitedBooksLastMonthPercentage: '',
    hoursReadLastMonths: [],
    chartMapData: [],
    purchasedBooks: 0,
    freeBooks: 0,
    topBooksByCareer: [],
    topVisitsByCareerLabels: [],
    topVisitsByCareerData: [],
    topVisitsByCareer: [],
    topStudentsByCareer: [],
    topReadingCareer: [],
    chartData: {
      labels: [],
      data: {
        series1: [],
        series2: [],
      },
      totalCurrentMonthVisits: 0,
      percentageDifference: 0,
    },
    popularBooks: [],
  })
  const loaders = ref({
    topReadingCareer: true,
    hoursPerday: true,
    hoursReadLastMonths: true,
    usersThisMonth: true,
    institutionsRegistered: true,
    inactiveReadersThisMonth: true,
    mostVisitedBooks: true,
    purchasedBooks: true,
    freeBooks: true,
    topBooksByCareer: true,
    topBooksByCategory: true,
    topVisitsByCareer: true,
    topStudentsByCareer: true,
    chartData: true,
    popularBooks: true,
  })
  const userName = JSON.parse(localStorage.getItem('user')!).name
  const props = defineProps<{
    templateLayout: boolean
  }>()

  const getList = () => {
    domain
      .getDashboardData(props.templateLayout, 'usersThisMonth')
      .then((response) => {
        const data = response.data as any
        dashboardData.value!.usersThisMonth = data.current_month_count
        dashboardData.value!.usersLastMonthPercentage =
          data.percentage_difference
      })
      .finally(() => {
        loaders.value.usersThisMonth = false
      })
    domain
      .getDashboardData(props.templateLayout, 'hoursPerday')
      .then((response) => {
        const data = response.data as any
        dashboardData.value!.hoursPerdayPercentage =
          data[0].percentage_difference == null
            ? '0.00'
            : data[0].percentage_difference
        const hours = data[0].inactive_current_count / 3600
        if (hours >= 1) {
          const wholeHours = Math.floor(hours)
          const minutes = Math.round((hours - wholeHours) * 60)
          dashboardData.value!.hoursPerday = `${wholeHours} h ${minutes} m`
        } else {
          const minutes = data[0].inactive_current_count / 60
          if (minutes >= 1) {
            const wholeMinutes = Math.floor(minutes)
            const seconds = Math.round((minutes - wholeMinutes) * 60)
            dashboardData.value!.hoursPerday = `${wholeMinutes} m ${seconds} s`
          } else {
            const seconds = data[0].inactive_current_count
            dashboardData.value!.hoursPerday = `${seconds.toFixed(0)} s`
          }
        }
      })
      .finally(() => {
        loaders.value.hoursPerday = false
      })
    domain
      .getDashboardData(props.templateLayout, 'purchasedBooks')
      .then((response) => {
        dashboardData.value.purchasedBooks = response.data as number
      })
      .finally(() => {
        loaders.value.purchasedBooks = false
      })
    domain
      .getDashboardData(props.templateLayout, 'topVisitsByCareer')
      .then((response) => {
        const res = response.data as any[]
        if (res.length === 0) {
          dashboardData.value!.topVisitsByCareerLabels = ['No hay visitas']
          dashboardData.value!.topVisitsByCareerData = [1]
        } else {
          dashboardData.value!.topVisitsByCareerLabels = res.map(
            (item) => item.name
          )
          dashboardData.value!.topVisitsByCareerData = res.map(
            (item) => item.value
          )
        }
      })
      .finally(() => {
        loaders.value.topVisitsByCareer = false
      })
    domain
      .getDashboardData(props.templateLayout, 'topBooksByCategory')
      .then((response) => {
        dashboardData.value.topBooksByCategory = response.data as any[]
      })
      .finally(() => {
        loaders.value.topBooksByCategory = false
      })
    domain
      .getDashboardData(props.templateLayout, 'freeBooks')
      .then((response) => {
        dashboardData.value.freeBooks = response.data as number
      })
      .finally(() => {
        loaders.value.freeBooks = false
      })
    domain
      .getDashboardData(props.templateLayout, 'topBooksByCareer')
      .then((response) => {
        dashboardData.value.topBooksByCareer = response.data as any[]
      })
      .finally(() => {
        loaders.value.topBooksByCareer = false
      })
    domain
      .getDashboardData(props.templateLayout, 'inactiveUsers')
      .then((response) => {
        const data = response.data as any
        dashboardData.value!.inactiveReadersThisMonth =
          data[0].inactive_current_count
        dashboardData.value!.inactiveReadersLastMonthPercentage =
          data[0].percentage_difference
      })
      .finally(() => {
        loaders.value.inactiveReadersThisMonth = false
      })
    domain
      .getDashboardData(props.templateLayout, 'mostVisitedBooks')
      .then((response) => {
        const data = response.data as any
        dashboardData.value!.mostVisitedBooks = Number.parseInt(
          data[0].current_avg
        )
        dashboardData.value!.mostVisitedBooksLastMonthPercentage =
          data[0].percentage_difference
      })
      .finally(() => {
        loaders.value.mostVisitedBooks = false
      })
    domain
      .getDashboardData(props.templateLayout, 'hoursReadLastMonths')
      .then((response) => {
        const res = response.data as any[]
        if (res.length === 0) {
          dashboardData.value.hoursReadLastMonths = [
            { month: 1, month_year: '1-2024', visits: 0, time: 0 },
          ]
          dashboardData.value.chartMapData = [
            {
              month: 1,
              iconColor: '#ddd',
              iconBackground: '#f5f5f5',
              visits: 0,
              hoursCount: 0,
            },
          ]
        } else {
          dashboardData.value.hoursReadLastMonths = res
          dashboardData.value.hoursReadLastMonths.forEach((item) => {
            dashboardData.value.chartMapData.push({
              month: item.month,
              iconColor: [
                '#F4511E',
                '#0288D1',
                '#5E35B1',
                '#FF4081',
                '#66BB6A',
              ][dashboardData.value.chartMapData.length % 5],
              iconBackground: [
                '#FBE9E7',
                '#E1F5FE',
                '#EDE7F6',
                '#FCE4EC',
                '#E8F5E9',
              ][dashboardData.value.chartMapData.length % 5],
              visits: item.visits,
              hoursCount: item.time,
            })
          })
        }
      })
      .finally(() => {
        loaders.value.hoursReadLastMonths = false
      })

    domain
      .getDashboardData(props.templateLayout, 'topReadingCareer')
      .then((response) => {
        const data = response.data as any
        const institutions: {
          id: number
          name: any
          iconBackground: any
          students: any
          change: any
          monthlyVisits: any
          iconColor: string
        }[] = []
        data.forEach((institution: any) => {
          institutions.push({
            id: institution.id,
            name: institution.name,
            students: institution.current_students,
            change: institution.percentage_difference,
            monthlyVisits: institution.readingTime,
            iconColor: ['#F4511E', '#0288D1', '#5E35B1', '#FF4081', '#66BB6A'][
              institutions.length % 5
            ],
            iconBackground: [
              '#FBE9E7',
              '#E1F5FE',
              '#EDE7F6',
              '#FCE4EC',
              '#E8F5E9',
            ][institutions.length % 5],
          })
        })
        dashboardData.value!.topReadingCareer = institutions
      })
      .finally(() => {
        loaders.value.topReadingCareer = false
      })
    domain
      .getDashboardData(props.templateLayout, 'chartData')
      .then((response) => {
        const data = response.data as any
        if (data.labels.length === 0) {
          dashboardData.value!.chartData = {
            labels: ['No hay visitas'],
            data: {
              series1: [
                0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
                0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
              ],
              series2: [
                0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
                0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
              ],
            },
            totalCurrentMonthVisits: 0,
            percentageDifference: 0,
          }
        } else {
          dashboardData.value!.chartData = {
            labels: data.labels,
            data: {
              series1: data.series1,
              series2: data.series2,
            },
            totalCurrentMonthVisits: data.totalCurrentMonthVisits,
            percentageDifference: data.percentageDifference,
          }
        }
      })
      .finally(() => {
        loaders.value.chartData = false
      })
    domain
      .getDashboardData(props.templateLayout, 'popularBooks')
      .then((response) => {
        dashboardData.value.popularBooks = response.data as any[]
      })
      .finally(() => {
        loaders.value.popularBooks = false
      })
  }

  onMounted(async () => {
    getList()
  })
</script>
<template>
  <div class="h-fit w-full overflow-y-auto">
    <div>
      <div class="row-span-1">
        <div class="admin-panel">
          <div class="welcome-message">
            <h2>Hola {{ userName }},</h2>
            <p>Bienvenido al panel administrador</p>
          </div>
          <div class="stats-container">
          <!-- 
            <Counter
              :template-layout="templateLayout"
              icon="bi bi-book-half"
              color="blue"
              value="freeBooks"
              :count="dashboardData.freeBooks"
              container="stat-icon icon-free-books"
              :title="'Libros gratuitos'"
              :loader="loaders.freeBooks"
            ></Counter>

            <div class="divider"></div> -->
            <Counter
              :template-layout="templateLayout"
              icon="bi bi-journals"
              container="stat-icon icon-purchased-books"
              color="green"
              value="purchasedBooks"
              :count="dashboardData.purchasedBooks"
              :title="'Libros'"
              :loader="loaders.purchasedBooks"
            ></Counter>
          </div>
        </div>
      </div>
      <div
        style="display: flex"
        class="row-span-1 gap-6"
      >
        <Cards
          color="#6f42c1"
          background="#E9E7FD"
          :counter="dashboardData.usersThisMonth"
          :percentage="dashboardData.usersLastMonthPercentage + ' %'"
          text="Usuarios registrados este mes"
          :loader="loaders.usersThisMonth"
        ></Cards>

        <Cards
          color="#FF9F43"
          background="#FFF0E1"
          :counter="dashboardData.inactiveReadersThisMonth"
          :percentage="dashboardData.inactiveReadersLastMonthPercentage + ' %'"
          text="Lectores no activos este mes"
          :loader="loaders.inactiveReadersThisMonth"
        ></Cards>

        <Cards
          color="#FF4C51"
          background="#FFE2E3"
          :counter="dashboardData.mostVisitedBooks"
          :percentage="dashboardData.mostVisitedBooksLastMonthPercentage + ' %'"
          text="Libros más visitados por dia este mes"
          :loader="loaders.mostVisitedBooks"
        ></Cards>
        <Cards
          background="#D6F4F8"
          color="#00BAD1"
          :counter="dashboardData.hoursPerday"
          :percentage="dashboardData.hoursPerdayPercentage + ' %'"
          text="Tiempo de lectura en promedio este mes"
          :loader="loaders.hoursPerday"
        ></Cards>
      </div>
      <br />
      <div
        style="display: flex"
        class="row-span-1 gap-6"
      >
        <div style="flex-basis: 30%">
          <doughnut
            :general="dashboardData.topVisitsByCareer"
            :template-layout="templateLayout"
            value="topVisitsByCareer"
            :labels="dashboardData.topVisitsByCareerLabels"
            :data="dashboardData.topVisitsByCareerData"
            title="Top Carreras Con Más Visitas"
            :loader="loaders.topVisitsByCareer"
          ></doughnut>
        </div>
        <div style="flex-basis: 70%">
          <LineChart
            :labels="dashboardData.chartData.labels"
            :data="dashboardData.chartData.data"
            :visits="dashboardData.chartData.totalCurrentMonthVisits"
            :percentage="dashboardData.chartData.percentageDifference"
            title="Visitas Últimos 2 Meses"
            :loader="loaders.chartData"
          ></LineChart>
        </div>
      </div>
      <br />
      <div
        style="display: flex"
        class="row-span-1 gap-6"
      >
        <div style="flex-basis: 50%">
          <PopularInstitutions
            :template-layout="templateLayout"
            value="topReadingCareer"
            :loader="loaders.topReadingCareer"
            :institutions="dashboardData.topReadingCareer"
            title="Carreras Con Mas Horas De Lectura"
          ></PopularInstitutions>
        </div>
        <div
          style="flex-basis: 50%"
          class="rounded-xl bg-white shadow-lg"
        >
          <InstitutionsMapTable
            value="popularInstitutions"
            :loader="loaders.hoursReadLastMonths"
            :data="dashboardData.hoursReadLastMonths"
            title="Horas Leídas Ultimos 6 Meses"
            :chart-data="dashboardData.chartMapData"
          ></InstitutionsMapTable>
        </div>
      </div>
      <br />
      <div
        style="display: flex"
        class="row-span-1 gap-6"
      >
        <div style="flex-basis: 33%">
          <TopBooksByCareer
            :template-layout="templateLayout"
            value="topBooksByCareer"
            :title="'Carreras Con Más Libros'"
            :data-table="dashboardData.topBooksByCareer"
            :label="'libros'"
            :loader="loaders.topBooksByCareer"
          ></TopBooksByCareer>
        </div>
        <div style="flex-basis: 33%">
          <MostReadBooks
            :template-layout="templateLayout"
            value="popularBooks"
            :title="'Libros Más Leídos'"
            :data-table="dashboardData?.popularBooks"
            :label="'visitas'"
            :loader="loaders.popularBooks"
          ></MostReadBooks>
        </div>
        <div style="flex-basis: 33%">
          <CategoryChart
            :data="dashboardData.topBooksByCategory"
            :loader="loaders.topBooksByCategory"
            :title="'Categorías Con Mas Libros'"
          ></CategoryChart>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
  .admin-panel {
    margin-bottom: 1rem;
    display: flex;
    align-items: center;
    padding: 20px;
    border-radius: 10px;
    background-color: white;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  }

  .welcome-message {
    flex: 1;
  }

  .welcome-message h2 {
    font-size: 24px;
    color: #333;
    margin: 0;
  }

  .welcome-message p {
    font-size: 16px;
    color: #666;
  }

  .stats-container {
    display: flex;
    align-items: center;
  }

  .divider {
    height: 40px;
    width: 1px;
    background-color: #ddd;
  }
</style>
