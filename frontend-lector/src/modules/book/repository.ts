// import http from '../../common/http'
import http from '@/common/http'
import { BookDetailsDTO, CommentResponse, TopBook } from './models'
import { HttpClient } from '@/common/http/client'
import { Environment } from '@/common/services/environment'
import { Metadata } from 'pdfjs-dist/types/src/display/metadata'
import store from '@/common/store'
const httpAdmin = new HttpClient({
  baseUrl: Environment.adminBackendUrl,
  authToken: () => null,
})

const httpInstitution = new HttpClient({
  baseUrl: Environment.institutionBackendUrl,
  authToken: () => {
    return store.state.token
  },
})

class BookRepository {
  readonly defaultBaseUrl = '/book'
  readonly favoritesUrl = '/favorite'
  readonly assessmentUrl = '/assessment'
  readonly commentsUrl = '/comment'
  readonly lastReadUrl = '/last_read'

  getTopFavorites() {
    return http.get<TopBook[]>(`${this.favoritesUrl}/findTop/`)
  }

  getLastRead() {
    return http.get<{
      total: number
      lastRead: TopBook[]
    }>(`/last_read/findTop/`)
  }

  getBookDetails(bookId: number, isAssigned: boolean) {
    return http.get<BookDetailsDTO>(
      `${this.defaultBaseUrl}/findone/${bookId}?isAssigned=${isAssigned}`
    )
  }

  getComments(bookId: number, page: number, isAssigned: boolean) {
    return http.get<CommentResponse>(
      `${this.commentsUrl}/findAll/${bookId}?page=${page}&isAssigned=${isAssigned}`
    )
  }

  getMetadata(params: { bookId: number; isAssigned: boolean }) {
    return http.get<Metadata>(
      `${this.defaultBaseUrl}/getMetadata/${params.bookId}?isAssigned=${params.isAssigned}`
    )
  }

  saveComment(data: { bookId: number; comment: string; isAssigned: boolean; replyId: number }) {
    return http.post(`${this.commentsUrl}/create`, data)
  }

  saveLastRead(data: { editionId: number; isAssigned: boolean }) {
    return http.post(`${this.lastReadUrl}/set`, data)
  }

  handleFavorite(data: { bookId: number; isAssigned: boolean }, mode: boolean) {
    if (mode) {
      return http.put(`${this.favoritesUrl}/remove/`, data)
    } else {
      return http.post(`${this.favoritesUrl}/set/`, data)
    }
  }

  rateBook(data: {
    editionId: number
    assessment: number
    isAssigned: boolean
  }) {
    return http.post(`${this.assessmentUrl}/set`, data)
  }

  checkFileExists(editionId: number, isAssigned: boolean) {
    return isAssigned
      ? httpAdmin.get<{ data: { exists: boolean, message: string } }>(
        `/public/check_file_exists/${editionId}`
      )
      : httpInstitution.get<{ data: { exists: boolean, message: string } }>(
        `/public/check_file_exists/${editionId}`
      )
  }

  createComment() { }

  updateComment() { }

  deleteComment() { }
}
export default new BookRepository()
