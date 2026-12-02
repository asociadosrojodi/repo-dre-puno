import { tryDomainTask } from '@/common/domain/try'
import { BookDetailsDTO, CommentResponse, Metadata, TopBook } from './models'
import repository from './repository'

class BookDomain {
  async getTopFavorites() {
    return tryDomainTask<TopBook[]>(() => repository.getTopFavorites())
  }

  async getBookDetails(bookId: number, isAssigned: boolean) {
    return tryDomainTask<BookDetailsDTO>(async () => {
      const { data, message } = await repository.getBookDetails(
        bookId,
        isAssigned
      )

      const result = data

      return { data: result, message: message }
    })
  }

  saveLastRead(data: { editionId: number; isAssigned: boolean }) {
    return tryDomainTask(() => repository.saveLastRead(data))
  }

  getMetadata(params: { bookId: number; isAssigned: boolean }) {
    return tryDomainTask(() => repository.getMetadata(params))
  }

  getLastRead() {
    return tryDomainTask(() => repository.getLastRead())
  }

  async getComments(bookId: number, page: number, isAssigned: boolean) {
    return tryDomainTask<CommentResponse>(async () => {
      const { data, message } = await repository.getComments(
        bookId,
        page,
        isAssigned
      )

      const result = data

      return { data: result, message: message }
    })
  }

  async saveComment(data: {
    replyId: number
    bookId: number
    comment: string
    isAssigned: boolean
  }) {
    return tryDomainTask(() => repository.saveComment(data))
  }

  handleFavorite(data: { bookId: number; isAssigned: boolean }, mode: boolean) {
    return tryDomainTask(() => repository.handleFavorite(data, mode))
  }

  rateBook(data: {
    editionId: number
    assessment: number
    isAssigned: boolean
  }) {
    return tryDomainTask(() => repository.rateBook(data))
  }

  checkFileExists(editionId: number, isAssigned: boolean) {
    return tryDomainTask(() =>
      repository.checkFileExists(editionId, isAssigned)
    )
  }
}

export default new BookDomain()
