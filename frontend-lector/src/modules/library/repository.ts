import http from '@/common/http'
import { SelectDTO, AllBooksDTO } from './models'

class LibraryDomain {
  readonly defaultBaseUrl = '/book'

  getSelectOptions() {
    return http.get<SelectDTO>(this.defaultBaseUrl + '/findallcc')
  }

  getAllBooks(
    page: number,
    search?: string,
    categoryId?: number,
    isAssigned?: boolean,
    careerId?: number,
    topRating?: boolean,
    isListView?: boolean
  ) {
    return http.get<AllBooksDTO>(
      `${this.defaultBaseUrl}/findAll?${Object.entries({
        page,
        search,
        categoryId,
        isAssigned,
        careerId,
        topRating,
        isListView
      })
        .filter(([_, value]) => value !== undefined)
        .map(([key, value]) => `${key}=${value}`)
        .join('&')}`
    )
  }
}

export default new LibraryDomain()
