import { tryDomainTask } from '@/common/domain/try'
import { CategoryDTO, ResponseCategory } from './models'
import repository from './repository'

class CategoriesDomain {
  async reportAllCategories() {
    return tryDomainTask<CategoryDTO[]>(async () => {
      return await repository.reportAllCategories()
    })
  }
  async getAllCategories(page: number, search?: string) {
    return tryDomainTask<ResponseCategory>(async () => {
      return await repository.getAllCategories(page, search)
    })
  }

  async addCategory(data: { name: string }) {
    return tryDomainTask(async () => {
      return await repository.addCategory(data)
    })
  }

  async updateCategory(id: number, data: { name: string }) {
    return tryDomainTask(async () => {
      return await repository.updateCategory(id, data)
    })
  }

  async deleteCategory(id: number) {
    return tryDomainTask(async () => {
      return await repository.deleteCategory(id)
    })
  }
}

export default new CategoriesDomain()
