import http from '@/common/http'
import { AllBooksDTO } from './models'

class MyLibraryDomain {
  readonly defaultBaseUrl = '/favorite'

  getFavoriteBooks(
    page: number,
    search?: string,
    categoryId?: number,
    careerId?: number
  ) {
    return http.get<AllBooksDTO>(
      `${this.defaultBaseUrl}/findAll?${Object.entries({
        page,
        search,
        categoryId,
        careerId,
      })
        .filter(([_, value]) => value !== undefined)
        .map(([key, value]) => `${key}=${value}`)
        .join('&')}`
    )
  }
}

export default new MyLibraryDomain()
