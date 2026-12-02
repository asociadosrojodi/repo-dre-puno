import http from '@/common/http'
import httpAdmin from '@/common/http/client_admin'
import { SelectDTO } from '../add-book/models'
import {
  BookDTO,
  LastEditionBookDTO,
  FullBookDTOModel,
  NewEditionDTO,
  DublinFormDTO,
  BookEditionsDTO,
  FileDTO,
  EditBookDTO,
  CompleteBook,
  BooksResponse,
  NewBooksResponse,
} from './models'

class BookRepository {
  readonly defaultBaseUrl = '/book'
  readonly defaultBaseAdminUrl = '/book_admin'
  readonly defaultBaseEditionUrl = '/edition'
  readonly defaultBaseDublinUrl = '/dublin_core'
  readonly defaultBasePdfUrl = '/file'

  getBooks(page: number) {
    return http.get<FullBookDTOModel[]>(
      `${this.defaultBaseUrl}/findAll?page=${page}`
    )
  }

  getBooks2(page: number, search?: string) {
    return http.get<BooksResponse>(
      `${this.defaultBaseUrl}/findAll?${Object.entries({ page, search })
        .filter(([_, value]) => value !== undefined)
        .map(([key, value]) => `${key}=${value}`)
        .join('&')}`
    )
  }

  getBooks3(page: number, search?: string, careerId?: number) {
    const querySearch = search ? `&search=${search}` : ''
    const queryCareer = careerId ? `&careerId=${careerId}` : ''
    const queries = `?page=${page}${querySearch}${queryCareer}`
    const url = `${this.defaultBaseAdminUrl}/findAll${queries}`

    return http.get<NewBooksResponse>(url)
  }

  getBooksAdmin(page: number, search?: string) {
    return http.get<BooksResponse>(
      `${this.defaultBaseAdminUrl}/findAll?${Object.entries({ page, search })
        .filter(([_, value]) => value !== undefined)
        .map(([key, value]) => `${key}=${value}`)
        .join('&')}`
    )
  }

  deleteBook(id: number) {
    //Se usa el title del resul, pero se puede obtener desde main.vue
    return http.delete(this.defaultBaseUrl + '/delete/' + id)
  }

  saveEdition(data: NewEditionDTO) {
    return http.post<NewEditionDTO>(
      this.defaultBaseEditionUrl + '/create',
      data
    )
  }

  saveDublin(data: DublinFormDTO) {
    return http.post<DublinFormDTO>(this.defaultBaseDublinUrl + '/create', data)
  }

  saveQuote(data: DublinFormDTO) {
    // return http.post<DublinFormDTO>(this.defaultBaseDublinUrl + '/create', data)
  }

  saveFile(file: File, editionId: number) {
    return http.putForm<{ id: number; front: string }>(
      this.defaultBasePdfUrl + '/create/' + editionId,
      {
        file,
      }
    )
  }

  updateFront(file: File, editionId: number) {
    return http.putForm(this.defaultBasePdfUrl + '/updateFront/' + editionId, {
      file,
    })
  }

  getBookEditions(bookId: number) {
    return http.get<BookEditionsDTO>(this.defaultBaseUrl + '/findone/' + bookId)
  }

  deleteEdition(editionId: number) {
    return http.delete(this.defaultBaseEditionUrl + '/delete/' + editionId)
  }

  getEditionData(editionId: number) {
    return http.get<NewEditionDTO>(
      this.defaultBaseEditionUrl + '/findone/' + editionId
    )
  }

  getDublinData(editionId: number) {
    return http.get<DublinFormDTO>(
      this.defaultBaseDublinUrl + '/findonebyedition/' + editionId
    )
  }

  getMultimediaData(editionId: number) {
    return http.get<FileDTO>(
      this.defaultBasePdfUrl + '/findOneByEdition/' + editionId
    )
  }

  updateEdition(editionId: number, data: NewEditionDTO) {
    return http.put<NewEditionDTO>(
      this.defaultBaseEditionUrl + '/update/' + editionId,
      data
    )
  }

  updateDublin(dublinId: number, data: DublinFormDTO) {
    return http.put<DublinFormDTO>(
      this.defaultBaseDublinUrl + '/update/' + dublinId,
      data
    )
  }

  updatePdf(file: File, pdfId: number) {
    return http.putForm<{ id: number; front: string }>(
      this.defaultBasePdfUrl + '/update/' + pdfId,
      {
        file,
      }
    )
  }

  getCategory() {
    return http.get<{
      categories: {
        id: number
        name: string
      }[]
      careers: {
        id: number
        name: string
      }[]
    }>(this.defaultBaseUrl + '/findAllCCA/')
  }

  updateBook(bookId: number, data: EditBookDTO) {
    return http.put<EditBookDTO>(
      this.defaultBaseUrl + '/update/' + bookId,
      data
    )
  }

  getSelectOptions() {
    return http.get<SelectDTO>(this.defaultBaseUrl + '/findallcca')
  }

  getSelectOptionsAdmin() {
    return http.get<SelectDTO>(this.defaultBaseAdminUrl + '/findallc')
  }

  toggleDownloadable(id: number, state: boolean) {
    return http.put(this.defaultBaseUrl + '/changeisprintable/' + id, { state })
  }

  downloadFile(editionId: number) {
    return http.getBlob(
      this.defaultBaseEditionUrl + '/download-book/' + editionId
    )
  }

  downloadFileAdmin(editionId: number) {
    return httpAdmin.get('/public/download-book/' + editionId)
  }

  upload(body: any) {
    return http.postForm<{ id: number; name: string; front: string }>(
      this.defaultBasePdfUrl + '/upload',
      body
    )
  }

  validISBN(isbn: string) {
    const url = this.defaultBaseEditionUrl + '/valid-isbn/' + isbn
    return http.get(url)
  }
}

export default new BookRepository()
