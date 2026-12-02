import http from '@/common/http'
import { CategoryDTO, ResponseCategory } from './models'

class CategoriesRepository {
  private readonly moduleCategoriesUrl = '/category'

  reportAllCategories() {
    return http.get<CategoryDTO[]>(this.moduleCategoriesUrl + '/report/all')
  }
  getAllCategories(page: number, search?: string) {
    let searchURL = ''
    if (search != '' && search != undefined) {
      searchURL = `&search=${search}`
    }
    return http.get<ResponseCategory>(
      `${this.moduleCategoriesUrl}/findAll?page=${page}${searchURL}`
    )
  }

  addCategory(data: { name: String }) {
    return http.post(this.moduleCategoriesUrl + '/create', data)
  }

  updateCategory(id: number, data: { name: String }) {
    return http.put(this.moduleCategoriesUrl + '/update/' + id, data)
  }

  deleteCategory(id: number) {
    return http.delete(this.moduleCategoriesUrl + '/delete/' + id)
  }
}

export default new CategoriesRepository()
