import { tryDomainTask } from '@/common/domain/try'
import { CategoryDTO, CategoryResponse } from './models'
import repository from './repository'

class CategoriesDomain {
  async getList(page: number) {
    return tryDomainTask<CategoryResponse>(async () => {
      const result = await repository.getList(page)
      return result
    })
  }

  async addCategory(data: { name: string }) {
    return tryDomainTask<CategoryDTO>(async () => {
      return await repository.add(data)
    })
  }

  async updateCategory(id: number, name: string) {
    return tryDomainTask<{ name: string }>(async () => {
      const result = await repository.update(id, name)
      return result
    })
  }

  async deleteCategory(careerId: number) {
    return tryDomainTask(async () => {
      const result = await repository.delete(careerId)
      return result
    })
  }
}

export default new CategoriesDomain()
