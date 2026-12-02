import http from '@/common/http'
import { HttpClient } from '@/common/http/client'
import { Environment } from '@/common/services/environment'
import store from '@/common/store'
import { BookPageText, BookInfo } from './model'

const httpAdmin = new HttpClient({
  baseUrl: Environment.adminBackendUrl,
  authToken: () => {
    return store.state.adminToken
  },
})

const httpInstitution = new HttpClient({
  baseUrl: Environment.institutionBackendUrl,
  authToken: () => {
    return store.state.token
  },
})

const httpGolangApi = new HttpClient({
  baseUrl: Environment.golangApiUrl,
  authToken: () => {
    return store.state.token
  },
})

class BookReaderRepository {
  // encryptedBook(token: string) {
  //   return http.post<{
  //     base64: string
  //     publicKey: string
  //     title: string
  //   }>(`/pdf-viewer/read`, {
  //     token,
  //   })
  // }

  getInitBookData(editionId: number, isAssigned: boolean) {
    if (isAssigned)
      return httpAdmin.get<BookInfo>(`/reader/config/${editionId}`)
    else return httpInstitution.get<BookInfo>(`/reader/config/${editionId}`)
  }

  getPeerPartsBookBase64(body: {
    bookUuid: string
    isAssigned: boolean
    from: number
    to: number
  }) {
    const { bookUuid, isAssigned, from, to } = body

    if (isAssigned) {
      return httpGolangApi.get<Array<string>>(
        `/reader-admin/${bookUuid}?from=${from}&to=${to}`
      )
    }
    return httpGolangApi.get<Array<string>>(
      `/reader-tenant/${bookUuid}?from=${from}&to=${to}`
    )
  }

  getAllBookBase64(editionId: number, isAssigned: boolean) {
    return httpGolangApi.getDownloadBookFormatPdf<any>(
      `/books/${editionId}?isAssigned=${isAssigned ? '1' : '0'}`
    )
  }

  // legacy function that is not used anymore in the codebase but still exists in the repository
  encryptedBook2(
    editionId: number,
    isAssigned: boolean,
    from: number,
    to: number
  ) {
    if (isAssigned) {
      return httpAdmin.get<{
        base64: string
        publicKey: string
      }>(`/reader/book/${editionId}?from=${from}&to=${to}`)
    } else {
      return httpInstitution.get<{
        base64: string
        publicKey: string
      }>(`/reader/book/${editionId}?from=${from}&to=${to}`)
    }
  }

  getAllBookmarks(args: { editionId: number; isAssigned: boolean }) {
    return http.get<{
      total: number
      viewBookmarks: {
        id: number
        numberPage: number
        createdAt: string
      }[]
    }>(`view_bookmark/findAll/${args.editionId}?isAssigned=${args.isAssigned}`)
  }

  createBookmark(args: {
    editionId: number
    pageNumber: number
    isAssigned: boolean
  }) {
    return http.post(`view_bookmark/create`, {
      editionId: args.editionId,
      numberPage: args.pageNumber,
      isAssigned: args.isAssigned,
    })
  }

  deleteBookmark(params: { id: number }) {
    return http.delete(`view_bookmark/delete/${params.id}`)
  }

  getAllCommentsOfPage(args: {
    editionId: number
    isAssigned: boolean
    pageNumber: number
  }) {
    return http.get<{
      total: number
      viewComments: {
        id: number
        ago: string
        comment: string
        date: string
      }[]
    }>(
      `view_comment/findAllByPage/${args.editionId}?isAssigned=${args.isAssigned}&numberPage=${args.pageNumber}`
    )
  }

  getAllComments(args: { editionId: number; isAssigned: boolean }) {
    return http.get<{
      total: number
      viewComments: {
        comments: {
          id: number
          ago: string
          date: string
          comment: string
        }[]
        numberPage: number
      }[]
    }>(
      `view_comment/findAllByEdition/${args.editionId}?isAssigned=${args.isAssigned}`
    )
  }

  createComment(args: {
    editionId: number
    pageNumber: number
    isAssigned: boolean
    comment: string
  }) {
    return http.post(`view_comment/create`, {
      editionId: args.editionId,
      numberPage: args.pageNumber,
      isAssigned: args.isAssigned,
      comment: args.comment,
    })
  }

  deleteComment(params: { id: number }) {
    return http.delete(`view_comment/delete/${params.id}`)
  }

  deletePageComments(params: {
    editionId: number
    numberPage: number
    isAssigned: boolean
  }) {
    return http.delete(
      `view_comment/deleteByPage/${params.editionId}` +
        `?isAssigned=${params.isAssigned}&numberPage=${params.numberPage}`
    )
  }

  getQuotes(params: { editionId: number; isAssigned: boolean }) {
    return http.get<
      {
        id: number
        format: string
        quote: string
      }[]
    >(`view_quote/findAll/${params.editionId}?isAssigned=${params.isAssigned}`)
  }

  getAllTextOfBook({
    editionId,
    isAssigned,
  }: {
    editionId: number
    isAssigned: boolean
  }) {
    return http.get<BookPageText[]>(
      `search/allExtractionText/${editionId}/${isAssigned}`
    )
  }

  setVisitedBook(params: { editionId: number; isAssigned: boolean }) {
    return http.post<{ centralVisitsId: number }>(`visited_book/set`, params)
  }

  updateVisitedBookTime(params: {
    centralVisitsId: number
    readingTime: number
  }) {
    return http.post<{ centralVisitsId: number }>(`visited_book/update`, params)
  }
}

export default new BookReaderRepository()
