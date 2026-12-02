import { tryDomainTask } from '@/common/domain/try'
import { AllBooksDTO } from './models'
import repository from './repository'

class LibraryDomain {
  async getFavoriteBooks(
    page: number,
    search?: string,
    categoryId?: number,
    careerId?: number
  ) {
    return tryDomainTask<AllBooksDTO>(async () => {
      const result = await repository.getFavoriteBooks(
        page,
        search,
        categoryId,
        careerId
      )
      return result
    })
  }
}

export default new LibraryDomain()
