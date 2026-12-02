export interface DashboardResponse {
  usersThisMonth: number
  usersLastMonthPercentage: string
  inactiveReadersThisMonth: number
  inactiveReadersLastMonthPercentage: string
  hoursPerday:string
  hoursPerdayPercentage:string
  mostVisitedBooks: number
  mostVisitedBooksLastMonthPercentage: string
  purchasedBooks: number
  freeBooks: number
  topBooksByCategory:{ categoryId: number; name: string; value: number }[]
  topBooksByCategoryLabels: string[]
  topBooksByCategoryData: number[]
  chartMapData: { month: number;iconColor: string;iconBackground:string; visits: number; hoursCount:number; }[]
  hoursReadLastMonths:{month:number,time:number,month_year:string,visits:number}[]
  topBooksByCareer: { careerId: number; name: string; value: number, institutions: number, edition: number, year: number }[]
  topVisitsByCareer: { careerId: number; name: string; value: number }[]
  topVisitsByCareerLabels: string[]
  topVisitsByCareerData: number[]
  topReadingCareer: {
    id: number,
    name: string,
    students: number,
    change: number,
    monthlyVisits: number,
    iconColor: string,
    iconBackground: string
  }[]
  topStudentsByCareer: {
    careerId: number
    name: string
    value: number
  }[]
  chartData: { data: { series1: number[], series2: number[] }; labels: string[];totalCurrentMonthVisits:number;percentageDifference:number }
  popularBooks: {
    editionId: number
    name: string
    value: number
    image: string
    dbSource: string
    edition:number
    year:number
  }[]
}
export interface hoursReadLastMonths{
  month:number
  time:number
  month_year:string
  visits:number
}
export interface DashBoardCareer {
  id:number,
  name: string,
  students: number,
  change: number,
  monthlyVisits: number,
  iconColor: string,
  iconBackground: string

}
export interface DashboardDetails {
  paginate: {
    page: number
    pageSize: number
    total: number
  }
  headers: string[]
  body: {
    name: string
    value: number
  }[]
}

export interface DashboardDetailsRequestBody {
  key: string
  page: number
  parameters?: {
    id: number
    dbSource?: string
  }
}

export interface DashboardMoreRequestBody {
  key: string
  page: number
}

export interface DownloadRequestBody {
  key: string
  parameters?: {
    id: number
    dbSource?: string
  }
  name?: string
}
