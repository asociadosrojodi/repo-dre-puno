import http from '@/common/http'
import {
  BookReport,
  CareerDTO,
  DuplicatedBookReport,
  FilterGeneralReport,
  FilterStudentsReport,
  InstitutionPeriodDetail,
  InstitutionPeriod,
  ReportDto,
  MaterialBibliography,
  FilterBooksByPeriodDetail,
} from './models'
class BookRepository {
  readonly reportsURL = '/reports'

  readonly defaultTenantReportsUrl = '/admin'

  readonly defaultCareerUrl = '/career'
  readonly defaultInstitutionUrl = '/institution'

  getBookReport(page: number, filter: FilterGeneralReport) {
    return http.post<BookReport>(
      this.reportsURL + '/all-books',
      {
        ...filter,
        page,
      },
    )
  }

  getInstitutionReport(page: number, Institution?: number) {
    return http.get<BookReport>(
      this.defaultTenantReportsUrl +
        `/books-assigned/${Institution}?page=` +
        page
    )
  }

  getDuplicatedReport(page: number) {
    return http.get<DuplicatedBookReport>(
      this.reportsURL + '/duplicated?page=' + page
    )
  }

  getCareers() {
    return http.get<CareerDTO>(this.defaultCareerUrl + '/getall')
  }

  download(body: FilterGeneralReport) {
    return http.downloadPost('reports/download-general-report' , 'reporte_libros',body)
  }

  getInstitutions() {
    const url = this.reportsURL + '/all-institutions-by-select'
    return http.get<{
      label: string
      value: number
    }[]>(url)
  }

  getStudents(page: number, filter:FilterStudentsReport) {
    const url = this.reportsURL + '/all-students'
    return http.post(url,{
      ...filter,
      page
    })
  }
  readershipByInstitute(page: number, institutionId?: number) {
    const institution = institutionId ? `&institution=${institutionId}` : ''
    const params = `?page=${page}${institution}`
    const url = this.reportsURL + '/all-readerships-institute' + params
    return http.get(url)
  }

  ActiveRegisteredStudentsReport(page: number, institutionId?: number) {
    const institution = institutionId ? `&institution=${institutionId}` : ''
    const params = `?page=${page}${institution}`
    const url = this.reportsURL + '/active-registered-students' + params
    return http.get(url)
  }
  readTimeReport(page: number, filters:FilterStudentsReport) {
    const url = this.reportsURL + '/report-reading-time'
    return http.post(url,{
      ...filters,
      page
    })
  }
  booksByPeriod(page: number, institutionId?: number) {
    const institution = institutionId ? `&institution=${institutionId}` : ''
    const params = `?page=${page}${institution}`
    const url = this.reportsURL + '/books-by-period' + params
    return http.get<{
      page : number
      pageSize : number,
      total : number,
      students:InstitutionPeriod[]
    }>(url)
  }
  booksByPeriodDetail(body:{
    page: number,
    institutionId: number,
    initDate: string|null,
    endDate: string|null
  }) {
    const { page, institutionId, initDate, endDate } = body
    const institution = institutionId ? `&institution=${institutionId}` : ''
    const dates = initDate && endDate ?  `&initDate=${initDate}&endDate=${endDate}` : ''
    const params = `?page=${page}${institution}${dates}`
    const url = this.reportsURL + '/books-by-period-detail' + params
    return http.get<{
      page : number
      pageSize : number,
      total : number,
      students: InstitutionPeriodDetail[]
    }>(url)
  }

  materialBibliography(page: number, institutionIds?: number[]) {
    const institution = institutionIds ? `&institution=${institutionIds.join(',')}` : ''
    const params = `?page=${page}${institution}`
    const url = this.reportsURL + '/categories' + params
    return http.get<{
      page : number
      pageSize : number,
      total : number,
      data: MaterialBibliography[]
    }>(url)
  }

  downloadStudents(filter:FilterStudentsReport) {
    return http.downloadPost(
      'reports/download-students',
      'reporte_estudiantes',
      filter
    )
  }

  downloadReport(data: ReportDto) {
    return http.downloadPost('reports/download-report/', data.reportName, data)
  }

  downloadReportBibliographyMaterial(institutionIds: number[]| null) {
    return http.downloadPost(
      'reports/download-bibliography-material',
      'reporte_material_bibliografico',
      { institutionIds }
    )
  }
  exportBooksByPeriod(filters:FilterBooksByPeriodDetail) {
    return http.downloadPost(
      'reports/download-books-by-period-report',
      'reporte_libros_por_periodo',
      filters
    )
  }

  downloadTimeReadReport(filters:FilterStudentsReport) {
    return http.downloadPost(
      'reports/download-time-read-report',
      'reporte_tiempo_lectura',
      filters
    )
  }
}

export default new BookRepository()
