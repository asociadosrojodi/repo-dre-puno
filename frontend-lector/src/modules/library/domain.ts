import { tryDomainTask } from '@/common/domain/try'
import { SelectDTO, AllBooksDTO } from './models'
import repository from './repository'

class LibraryDomain {
  async getSelectOptions() {
    return tryDomainTask<SelectDTO>(async () => {
      const result = await repository.getSelectOptions()
      return result
    })
  }

  async getAllBooks(
    page: number,
    search?: string,
    categoryId?: number,
    isAssigned?: boolean,
    careerId?: number,
    topRating?: boolean,
    isListView?: boolean
  ) {
    return tryDomainTask<AllBooksDTO>(async () => {
      const result = await repository.getAllBooks(
        page,
        search,
        categoryId,
        isAssigned,
        careerId,
        topRating,
        isListView
      )
      return result
    })
  }
}

export default new LibraryDomain()
