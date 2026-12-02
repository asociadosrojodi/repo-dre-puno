import { tryDomainTask } from '@/common/domain/try'
import {
  CareerDTO,
  AssignedBooksDTO,
  CategoryDTO,
  CareerResponse,
  CareerBooksResponse,
  CareerRejectedBooksResponse,
} from './models'
import repository from './repository'

class InstitutionDomain {
  async getAllInstitutions(page: number) {
    return tryDomainTask<CareerResponse>(async () => {
      const result = await repository.getAllCareers(page)
      return result
    })
  }

  async getBooks(careerId: number, page: number, search?: string) {
    return tryDomainTask<CareerRejectedBooksResponse>(async () => {
      const result = await repository.getBooks(careerId, page, search)
      return result
    })
  }

  async getAllRejectedBooks(careerId: number, page: number) {
    return tryDomainTask<CareerBooksResponse>(async () => {
      const result = await repository.getUnassignBooks(careerId, page)
      return result
    })
  }

  async assignBooks(id: number, data: AssignedBooksDTO) {
    return tryDomainTask<any>(async () => {
      const result = await repository.assignBooks(id, data)
      return result
    })
  }

  async unassignBooks(careerId: number, bookId: number) {
    return tryDomainTask(async () => {
      const result = await repository.unassignBook(careerId, bookId)
      return result
    })
  }

  async addCareer(data: { name: string }) {
    return tryDomainTask<CareerDTO>(async () => {
      return await repository.addCareer(data)
    })
  }

  async getAllCategories() {
    return tryDomainTask<CategoryDTO[]>(async () => {
      const { data, message } = await repository.getAllCategories()

      const categories = data.categories

      return { data: categories, message }
    })
  }

  async deleteCareer(careerId: number) {
    return tryDomainTask(async () => {
      const result = await repository.deleteCareer(careerId)

      return result
    })
  }

  async updateCareer(careerId: number, name: string) {
    return tryDomainTask<{ name: string }>(async () => {
      const result = await repository.updateCareer(careerId, name)

      return result
    })
  }
}

export default new InstitutionDomain()
