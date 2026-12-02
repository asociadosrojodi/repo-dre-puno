import { tryDomainTask } from '@/common/domain/try'
import {
  BookReport,
  Career,
  DuplicatedBookReport,
  Institution,
  ReportDto,
} from './models'
import repository from './repository'

class BookDomain {
  async getBookReport(page: number, source: number, career?: number) {
    return tryDomainTask<BookReport>(async () => {
      const result = await repository.getBookReport(page, source, career)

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

  async booksByPeriodDetail(page: number, initDate: string, endDate: string) {
    return tryDomainTask(async () => {
      return await repository.booksByPeriodDetail(page, initDate, endDate)
    })
  }

  async readershipByInstitute(page: number, institutionId?: number) {
    return tryDomainTask(async () => {
      return await repository.readershipByInstitute(page, institutionId)
    })
  }

  async booksByPeriod(page: number, institutionId?: number) {
    return tryDomainTask(async () => {
      return await repository.booksByPeriod(page, institutionId)
    })
  }

  download(career: number, source: number) {
    return repository.download(career, source)
  }
  downloadReport(data: ReportDto) {
    return repository.downloadReport(data)
  }

  async getStudents(page: number, careerId?: number) {
    return tryDomainTask(async () => {
      return await repository.getStudents(page, careerId)
    })
  }

  downloadStudents(careerId: number) {
    return repository.downloadStudents(careerId)
  }

  getBooksForDownload(source: number, career?: number) {
    return repository.getBooksForDownload(source, career)
  }

  getStudentsForDownload(career: number) {
    return repository.getStudentsForDownload(career)
  }
  async accessReport(page: number, careerId?: number) {
    return tryDomainTask(async () => {
      return await repository.accessReport(page, careerId)
    })
  }
  async inactivityReport(page: number, careerId?: number) {
    return tryDomainTask(async () => {
      return await repository.inactivityReport(page, careerId)
    })
  }
  async readTimeReport(page: number, institutionId?: number) {
    return tryDomainTask(async () => {
      return await repository.readTimeReport(page, institutionId)
    })
  }
}

export default new BookDomain()
