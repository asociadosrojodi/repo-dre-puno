import http from '@/common/http'
import { CategoryDTO, CategoryResponse } from './models'

class CategoriesRepository {
  private readonly defaultBaseUrl = '/category'

  getList(page: number) {
    return http.get<CategoryResponse>(
      `${this.defaultBaseUrl}/findall?page=${page}`
    )
  }

  add(data: { name: string }) {
    return http.post<CategoryDTO>(this.defaultBaseUrl + '/create', data)
  }

  delete(id: number) {
    return http.delete(this.defaultBaseUrl + '/delete/' + id)
  }

  update(id: number, name: string) {
    return http.put<{ name: string }>(this.defaultBaseUrl + '/update/' + id, {
      name,
    })
  }
}

export default new CategoriesRepository()
