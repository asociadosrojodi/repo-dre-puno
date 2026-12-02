import http from '@/common/http'
import {
  CareerDTO,
  AllBooksDTO,
  AssignedBooksDTO,
  FullBookDTO,
  CategoryDTO,
  CareerResponse,
  CareerBooksResponse,
  CareerRejectedBooksResponse,
  ResponseCategory,
} from './models'

class InstitutionRepository {
  private readonly defaultBaseUrl = '/career'
  private readonly defaultBaseUrlBooks = '/book'
  readonly defaultBaseCareerUrl = '/career'
  private readonly defaultBaseCategoryUrl = '/category'

  getAllCareers(page: number, search?: string) {
    return http.get<CareerResponse>(
      `${this.defaultBaseUrl}/findall?page=${page}`
    )
  }

  getBooks(careerId: number, page: number, search?: string) {
    let searchURL = ''
    if (search != '' && search != undefined) {
      searchURL = `&search=${search}`
    }
    return http.get<CareerRejectedBooksResponse>(
      `${this.defaultBaseUrl}/findone/${careerId}?page=${page}${searchURL}`
    )
  }

  getUnassignBooks(careerId: number, page: number) {
    return http.get<CareerBooksResponse>(
      this.defaultBaseUrlBooks +
        '/findAllUnassigned/' +
        careerId +
        '?page=' +
        page
    )
  }

  assignBooks(id: number, data: AssignedBooksDTO) {
    return http.post<AssignedBooksDTO>(
      this.defaultBaseUrl + '/assignBooks/' + id,
      data
    )
  }

  getAllBooks(page: number) {
    return http.get<FullBookDTO[]>(
      `${this.defaultBaseUrlBooks}/findAll?page=${page}`
    )
  }

  getAllCategories() {
    return http.get<ResponseCategory>(this.defaultBaseCategoryUrl + '/findall/')
  }

  unassignBook(careerId: number, bookId: number) {
    return http.post(this.defaultBaseUrl + '/unassignBooks/' + careerId, {
      booksId: [bookId],
    })
  }

  addCareer(data: { name: string }) {
    return http.post<CareerDTO>(this.defaultBaseCareerUrl + '/create', data)
  }

  deleteCareer(careerId: number) {
    return http.delete(this.defaultBaseCareerUrl + '/delete/' + careerId)
  }

  updateCareer(careerId: number, name: string) {
    return http.put<{ name: string }>(
      this.defaultBaseCareerUrl + '/update/' + careerId,
      { name }
    )
  }
}

export default new InstitutionRepository()
