import { tryDomainTask } from '@/common/domain/try'
import {
  BookReport,
  Career,
  DuplicatedBookReport,
  FilterBooksByPeriodDetail,
  FilterGeneralReport,
  FilterStudentsReport,
  ReportDto,
} from './models'
import repository from './repository'

class BookDomain {
  async getBookReport(page: number, filter: FilterGeneralReport) {
    return tryDomainTask<BookReport>(async () => {
      const result = await repository.getBookReport(page, filter)
      const data = {
        pagination: result.data.pagination,
        data: result.data.data,
      }

      return { data: data, message: result.message }
    })
  }

  async getDuplicatedReport(page: number) {
    return tryDomainTask<DuplicatedBookReport>(async () => {
      const result = await repository.getDuplicatedReport(page)
      const list = result.data.data.map((v) => {
        return {
          title: v.title,
          isbn: v.isbn,
          category: v.category,
        }
      })

      const data = {
        pagination: result.data.pagination,
        data: list,
      }

      return { data: data, message: result.message }
    })
  }

  async getCareers() {
    return tryDomainTask<Career[]>(async () => {
      const response = await repository.getCareers()
      const careers = response.data.careers.map((v) => {
        return { value: v.id, label: v.name }
      })

      return { data: careers, message: response.message }
    })
  }

  downloadGeneralReport(data:FilterGeneralReport) {
    return repository.download(data)
  }

  async getInstitutions() {
    return tryDomainTask(async () => {
      return await repository.getInstitutions()
    })
  }

  async getStudents(page: number, filter:FilterStudentsReport) {
    return tryDomainTask(async () => {
      return await repository.getStudents(page, filter)
    })
  }
  async readershipByInstitute(page: number, institutionId?: number) {
    return tryDomainTask(async () => {
      return await repository.readershipByInstitute(page, institutionId)
    })
  }
  async ActiveRegisteredStudentsReport(page: number, institutionId?: number) {
    return tryDomainTask(async () => {
      return await repository.ActiveRegisteredStudentsReport(
        page,
        institutionId
      ) 
    })
  }
  async readTimeReport(page: number,filters:FilterStudentsReport) {
    return tryDomainTask(async () => {
      return await repository.readTimeReport(page, filters)
    })
  }
  async booksByPeriod(page: number, institutionId?: number) {
    return tryDomainTask(async () => {
      return await repository.booksByPeriod(page, institutionId)
    })
  }
  async booksByPeriodDetail(body:{
    page: number,
    institutionId: number,
    initDate: string|null,
    endDate: string|null
  }) {
    return tryDomainTask(async () => {
      return await repository.booksByPeriodDetail(body)
    })
  }
  async materialBibliography(page: number, institutionIds?: number[]) {
    return tryDomainTask(async () => {
      return await repository.materialBibliography(page, institutionIds)
    })
  }
  downloadStudents( filter:FilterStudentsReport) {
    return repository.downloadStudents(filter)
  }
  downloadReport(data: ReportDto) {
    return repository.downloadReport(data)
  }

  downloadTimeReadReport(filters:FilterStudentsReport) {
    return repository.downloadTimeReadReport(filters)
  }

  downloadReportBibliographyMaterial(institutionIds: number[]| null) {
    return repository.downloadReportBibliographyMaterial(institutionIds)
  }
  async exportBooksByPeriod (filter:FilterBooksByPeriodDetail) {
    return await repository.exportBooksByPeriod(filter)
}
}

export default new BookDomain()
