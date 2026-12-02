import http from '@/common/http'
import {
  Book,
  BookReport,
  CareerDTO,
  DuplicatedBookReport,
  ReportDto,
} from './models'

class BookRepository {
  readonly reportsURL = '/reports'

  readonly defaultTenantReportsUrl = '/admin'

  readonly defaultCareerUrl = '/career'
  readonly defaultInstitutionUrl = '/institution'

  getBookReport(page: number, source: number, career?: number) {
    const careerQuery = career ? '&career=' + career : ''

    const url = `${this.reportsURL}/all-books?page=${page}&source=${source}${careerQuery}`

    return http.get<BookReport>(url)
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

  download(career: number, source: number) {
    const url = `${this.reportsURL}/download/${career}?source=${source}`
    return http.downloadGet(url, 'reporte_libros')
  }

  getStudents(page: number, careerId?: number) {
    const career = careerId ? `&career=${careerId}` : ''
    const params = `?page=${page}${career}`
    const url = this.reportsURL + '/all-students' + params
    return http.get(url)
  }

  downloadStudents(careerId: number) {
    return http.downloadGet(
      'reports/download-students/' + careerId,
      'reporte_estudiantes'
    )
  }
  downloadReport(data: ReportDto) {
    return http.downloadPost('reports/download-report/', data.reportName, data)
  }
  booksByPeriod(page: number, institutionId?: number) {
    const institution = institutionId ? `&institution=${institutionId}` : ''
    const params = `?page=${page}${institution}`
    const url = this.reportsURL + '/books-by-period' + params
    return http.get(url)
  }

  readershipByInstitute(page: number, institutionId?: number) {
    const institution = institutionId ? `&institution=${institutionId}` : ''
    const params = `?page=${page}${institution}`
    const url = this.reportsURL + '/all-readerships-institute' + params
    return http.get(url)
  }

  booksByPeriodDetail(page: number, initDate: string, endDate: string) {
    const dates = `&initDate=${initDate}&endDate=${endDate}`
    const params = `?page=${page}${dates}`
    const url = this.reportsURL + '/books-by-period-detail' + params
    return http.get(url)
  }

  getBooksForDownload(source: number, career?: number) {
    const careerQuery = career ? '&career=' + career : ''
    const url = `${this.reportsURL}/all-books-pdf?source=${source}${careerQuery}`
    return http.get<Array<Book>>(url)
  }

  getStudentsForDownload(career: number) {
    const url = `${this.reportsURL}/all-students-pdf?career=${career}`
    return http.get<Array<any>>(url)
  }

  accessReport(page: number, careerId?: number) {
    const career = careerId ? `&career=${careerId}` : ''
    const params = `?page=${page}${career}`
    const url = this.reportsURL + '/access-report' + params
    return http.get(url)
  }

  inactivityReport(page: number, careerId?: number) {
    const career = careerId ? `&career=${careerId}` : ''
    const params = `?page=${page}${career}`
    const url = this.reportsURL + '/inactivity-report' + params
    return http.get(url)
  }
  readTimeReport(page: number, careerId?: number) {
    const institution = careerId ? `&career=${careerId}` : ''
    const params = `?page=${page}${institution}`
    const url = this.reportsURL + '/report-reading-time' + params
    return http.get(url)
  }
}

export default new BookRepository()
