import { tryDomainTask } from '@/common/domain/try'
import repository from './repository'

class BookReaderDomain {
  // async encryptedBook(token: string) {
  //   return tryDomainTask<{
  //     base64: string
  //     publicKey: string
  //     title: string
  //   }>(() => repository.encryptedBook(token))
  // }

  async getInitBookData(editionId: number, isAssigned: boolean) {
    return tryDomainTask(() =>
      repository.getInitBookData(editionId, isAssigned)
    )
  }

  // legacy function that is not used anymore in the codebase but still exists in the repository
  async encryptedBook2(
    editionId: number,
    isAssigned: boolean,
    from: number,
    to: number
  ) {
    return tryDomainTask<{
      base64: string
      publicKey: string
    }>(
      async () =>
        await repository.encryptedBook2(editionId, isAssigned, from, to)
    )
  }

  async getPeerPartsBookBase64(body: {
    bookUuid: string
    isAssigned: boolean
    from: number
    to: number
  }) {
    return tryDomainTask(() => repository.getPeerPartsBookBase64(body))
  }

  async getAllBookBase64(editionId: number, isAssigned: boolean) {
    return repository.getAllBookBase64(editionId, isAssigned)
  }

  getAllBookmarks(args: { editionId: number; isAssigned: boolean }) {
    return tryDomainTask(() => repository.getAllBookmarks(args))
  }

  createBookmark(args: {
    editionId: number
    pageNumber: number
    isAssigned: boolean
  }) {
    return tryDomainTask(() => repository.createBookmark(args))
  }

  deleteBookmark(params: { id: number }) {
    return tryDomainTask(() => repository.deleteBookmark(params))
  }

  getAllCommentsOfPage(args: {
    editionId: number
    isAssigned: boolean
    pageNumber: number
  }) {
    return tryDomainTask(() => repository.getAllCommentsOfPage(args))
  }

  getAllComments(args: { editionId: number; isAssigned: boolean }) {
    return tryDomainTask(() => repository.getAllComments(args))
  }

  createComment(args: {
    editionId: number
    pageNumber: number
    isAssigned: boolean
    comment: string
  }) {
    return tryDomainTask(() => repository.createComment(args))
  }

  deleteComment(params: { id: number }) {
    return tryDomainTask(() => repository.deleteComment(params))
  }

  deletePageComments(params: {
    editionId: number
    numberPage: number
    isAssigned: boolean
  }) {
    return tryDomainTask(() => repository.deletePageComments(params))
  }

  getQuotes(params: { editionId: number; isAssigned: boolean }) {
    return tryDomainTask(() => repository.getQuotes(params))
  }

  getAllTextOfBook(params: { editionId: number; isAssigned: boolean }) {
    return tryDomainTask(() => repository.getAllTextOfBook(params))
  }

  setVisitedBook(params: { editionId: number; isAssigned: boolean }) {
    return tryDomainTask(() => repository.setVisitedBook(params))
  }
  updateVisitedBookTime(params: {
    centralVisitsId: number
    readingTime: number
  }) {
    return tryDomainTask(() => repository.updateVisitedBookTime(params))
  }
}

export default new BookReaderDomain()
